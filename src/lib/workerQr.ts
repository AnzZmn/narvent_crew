/**
 * What a worker's Profile QR holds, and how a field coordinator's scanner reads it back.
 * "NARVENT:W:<Narvent Id>", e.g. "NARVENT:W:KL11ST03AK".
 *
 * It's static, so a screenshot works too. The coordinator sees the scanned person's name (and
 * photo, when the API sends one) to match the face. For stronger checks, have the backend issue a
 * short-lived signed token and put that in the QR instead.
 */
const PREFIX = "NARVENT:W:";

export const workerQrValue = (nuId: string) => PREFIX + nuId.toUpperCase();

/** The Narvent Id in a scanned code, or null when it isn't a Narvent worker QR. */
export function parseWorkerQr(data: string): string | null {
  const s = data.trim();
  if (!s.toUpperCase().startsWith(PREFIX)) return null;
  const id = s.slice(PREFIX.length).toUpperCase();
  return /^[A-Z0-9]{4,20}$/.test(id) ? id : null;
}
