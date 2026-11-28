# Module: Auth (phone + OTP)

**Status:** UI complete, logic not wired. No Supabase auth calls anywhere in the app.

## Files
- Routes: `src/app/(auth)/_layout.tsx` (headerless Stack), `phone.tsx`, `otp.tsx`
- UI: `expo-login/` (`index.ts` picks `LoginIOS` | `LoginAndroid` by `Platform.OS`), `expo-verify/` (`index.ts` picks `VerifyNumberIOS` | `../expo-android-verify/VerifyNumberAndroid`)
- Backend: `supabase/functions/send-whatsapp-otp/index.ts`, `supabase/config.toml`

## Flow (as implemented)
1. `phone.tsx` → `<Login onRequestOtp>`. The component validates an Indian mobile number (`/^[6-9]\d{9}$/` on iOS) and calls the handler with E.164 `+91XXXXXXXXXX`.
2. The handler only does `router.push({pathname:"/otp", params:{phone}})`. **It doesn't call `supabase.auth.signInWithOtp`.**
3. `otp.tsx` → `<Verify onSubmit onResend onBack>`. The code is 6 digits, with a 30s resend cooldown inside the component.
4. `onSubmit` → `router.replace("/(onboarding)/profile_setup")` for any code. **It doesn't call `verifyOtp`.** `onResend` is a no-op.
5. The `phone` param is never read in `otp.tsx`, so it isn't passed to `<Verify phone>` (which is display-only).

## Component contracts
| Component | Props |
|---|---|
| Login (iOS/Android) | `onRequestOtp(phone)`, `onCountryPress?` (iOS only; passed as a no-op), `countryCode="+91"`, `countryLabel` |
| Verify (iOS/Android) | `phone?`, `onBack`, `onSubmit(code)`, `onResend()`. Errors thrown from handlers are caught and `console.error`'d (no user feedback) |

## Backend: WhatsApp OTP (Supabase Auth "Send SMS" hook)
- Verifies the Standard Webhooks signature (`SEND_SMS_HOOK_SECRET`, strips the `v1,whsec_` prefix), then sends Meta WhatsApp Cloud API v21 template (`META_WA_TEMPLATE_NAME`, default `narvent_otp`) with the OTP as body + button param.
- Returns `{}` 200 on success, 500 on a Meta error, 400 on a verify/parse error.
- `verify_jwt=false` (correct for an auth hook). The hook has to be enabled in the Supabase dashboard (Auth → Hooks). Deploy state is unknown.

## Issues
- **Auth is bypassed:** `src/app/index.tsx` redirects straight to `/(app)/(tabs)`, and no layout checks for a session. See [[navigation]].
- Real OTP isn't wired up. Needed: `signInWithOtp({phone})` in phone.tsx, and `verifyOtp({phone, token, type:'sms'})` in otp.tsx, reading `phone` via `useLocalSearchParams`.
- Unused imports: `LoginAndroid` in phone.tsx, and `VerifyNumberAndroid`/`StyleSheet`/`Text`/`View` in otp.tsx.
- Duplicate code: `expo-login/LoginAndroid.tsx` (419 LOC) and `expo-android-login/LoginAndroid.tsx` (411 LOC) are divergent copies. Only the `expo-login` one is reachable (via index). `expo-android-verify` is the real Android verify screen.
- (Corrected in Phase 6) the live `expo-login/LoginAndroid` also validates `[6-9]`. Only the dead `expo-android-login` copy lacks it.
- No error UI when OTP request/verify fails.
- `onCountryPress` is a no-op, so the country picker isn't implemented (+91 is hard-coded).
