# Module: Onboarding (profile setup)

**Status:** UI complete (4-step wizard, real image picker + date picker). Submitted data is thrown away.

## Files
- Routes: `src/app/(onboarding)/_layout.tsx` (SafeAreaProvider + headerless Stack. The root layout already provides SafeAreaProvider, so this one is redundant), `profile_setup.tsx`
- UI: `expo-setup-profile/index.ts` → `SetupProfileIOS` (959 LOC, frosted BlurView) | `SetupProfileAndroid` (813 LOC)
- Unused duplicate: `expo-android-setup-profile/SetupProfileAndroid.tsx` (880 LOC, about 200 lines differ)

## Flow
Entered from `otp.tsx` (`router.replace`). Steps (`TOTAL=4`, "Step n of 4" + progress bar):
| Step | Field | Validation |
|---|---|---|
| 0 | Photo (optional, `ImagePicker.launchImageLibraryAsync`, edit+aspect) + first name | name ≥ 2 chars |
| 1 | DOB text / `@react-native-community/datetimepicker` sheet | `parseDob` → ISO, 100-year min |
| 2 | Aadhaar number | 12 digits, not starting 0/1 (no Verhoeff checksum) |
| 3 | Aadhaar card image | required |
Back on step 0 → `onBack` (router.back to OTP).

## Contract
```ts
type ProfileData = { photoUri: string|null; firstName: string; dob: string /*ISO*/; aadhar: string /*12 digits*/; aadharCardUri: string };
<SetupProfile onBack onSubmit(data) initial?: Partial<{firstName, photoUri}> />
```
`ProfileData` is exported from the iOS file. **This name collides** with `expo-my-profile`'s `ProfileData` type (a different shape).

## Issues
- `onSubmit` ignores `data` → `router.replace("/(app)/(tabs)")`. There's no upload (Supabase Storage) and no `workers` row insert.
- **PII:** the Aadhaar number and card image are sensitive (UIDAI rules). They'll need encrypted storage, a private bucket + RLS, and possibly masking (only store the last 4 digits).
- Only a gallery picker, no camera option. Media-library permission denial fails silently.
- No persistence of a partially completed wizard. There's also no "onboarding complete" flag to gate routing (see [[navigation]]).
- Overlaps with profile-v2's personal/documents sections (`expo-profile-v2` also collects Aadhaar via DocumentsPage, [[profile]]). The two data models aren't reconciled.
