-- Slot booking confirmed by a WhatsApp OTP, then approved by HR.
-- Flow: booking-otp verify → bookings.status = 'pending' → HR sets 'approved' (or 'rejected')
-- → Database Webhook → booking-status-notify sends the worker a WhatsApp message.
-- booking_otps is only touched by the booking-otp edge function (service role);
-- RLS is on with no policies, so clients can't read codes or hashes.
-- job_id is text until a jobs table exists; add a foreign key then.

create table public.booking_otps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null,
  slot_label text,
  job_title text,
  code_hash text not null,
  attempts smallint not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index booking_otps_user_job_idx
  on public.booking_otps (user_id, job_id, created_at desc);

alter table public.booking_otps enable row level security;

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null,
  slot_label text,
  job_title text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled', 'completed')),
  -- when HR approved / rejected, and an optional reason shown to the worker
  decided_at timestamptz,
  decision_note text,
  -- WhatsApp confirmation sent for the current status (set by booking-status-notify)
  notified_status text,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create index bookings_pending_idx on public.bookings (created_at)
  where status = 'pending';

-- Stamp decided_at when HR changes a pending booking.
create function public.bookings_stamp_decision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('approved', 'rejected') then
    new.decided_at := now();
  end if;
  return new;
end;
$$;

create trigger bookings_stamp_decision
  before update of status on public.bookings
  for each row execute function public.bookings_stamp_decision();

alter table public.bookings enable row level security;

-- Workers can read their own bookings (the app polls their status). Inserts happen in the
-- edge function after the OTP checks out, and HR approves from the dashboard / admin tools
-- (service role), so there are no insert or update policies for clients.
create policy "Workers read own bookings"
  on public.bookings for select
  to authenticated
  using ((select auth.uid()) = user_id);
