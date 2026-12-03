import * as ImagePicker from "expo-image-picker";

/**
 * Everything that talks to the outside world. Pass your own implementations to
 * <ProfileFlow services={{…}} />; anything you leave out falls back to these defaults.
 */

export type IfscResult = { bank: string; branch: string; city?: string };
export type PhotoSide = "front" | "back";

export type ProfileServices = {
  /** null = no bank for this IFSC. Throw on network errors. */
  lookupIfsc: (ifsc: string) => Promise<IfscResult | null>;
  /**
   * Capture (camera) or upload (gallery) one side of a document. Return a local file uri, or null
   * if cancelled. Throw PhotoPermissionError when access is refused.
   */
  pickDocumentPhoto: (
    docId: string,
    side: PhotoSide,
    source: "camera" | "library",
  ) => Promise<string | null>;
  /**
   * Profile photo from the camera (front) or the gallery, cropped square. Return a local file
   * uri, or null if cancelled. Throw PhotoPermissionError when access is refused.
   */
  pickProfilePhoto: (source: "camera" | "library") => Promise<string | null>;
  /**
   * Removing a bank account: send a 6-digit code to the worker's WhatsApp. Reject with a readable
   * message. `resendIn` = seconds until "Resend code" (default 30).
   */
  sendBankRemovalOtp: (accountId: string) => Promise<{ maskedPhone?: string; resendIn?: number }>;
  /** Check the code; the backend removes the account on success. Resolve false for a wrong code. */
  verifyBankRemovalOtp: (accountId: string, code: string) => Promise<boolean>;
};

/** The code the mock OTP accepts (dev builds show it as a hint) */
export const DEMO_REMOVAL_OTP = "123456";

/** Camera or photo access was refused; `canAskAgain` false means only Settings can fix it. */
export class PhotoPermissionError extends Error {
  constructor(
    public source: "camera" | "library",
    public canAskAgain: boolean,
  ) {
    super(`${source} permission denied`);
  }
}

export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Razorpay's free public IFSC API. No key needed. 404 → not found. */
async function lookupIfsc(ifsc: string): Promise<IfscResult | null> {
  const res = await fetch(
    `https://ifsc.razorpay.com/${encodeURIComponent(ifsc)}`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`IFSC lookup failed: ${res.status}`);
  const j = await res.json();
  return { bank: j.BANK, branch: j.BRANCH, city: j.CITY };
}

/** expo-image-picker: back camera or the system photo picker; the worker can crop to the card. */
async function pickDocumentPhoto(
  _docId: string,
  _side: PhotoSide,
  source: "camera" | "library",
): Promise<string | null> {
  const perm =
    source === "camera"
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new PhotoPermissionError(source, perm.canAskAgain);
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    quality: 0.8,
  };
  const res =
    source === "camera"
      ? await ImagePicker.launchCameraAsync({ ...options, cameraType: ImagePicker.CameraType.back })
      : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets[0]) return null;
  return res.assets[0].uri;
}

/** expo-image-picker: front camera or the system photo picker, square crop. */
async function pickProfilePhoto(
  source: "camera" | "library",
): Promise<string | null> {
  const perm =
    source === "camera"
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new PhotoPermissionError(source, perm.canAskAgain);
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  };
  const res =
    source === "camera"
      ? await ImagePicker.launchCameraAsync({
          ...options,
          cameraType: ImagePicker.CameraType.front,
        })
      : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets[0]) return null;
  return res.assets[0].uri;
}

/**
 * MOCK. A real one calls your backend (like the booking-otp edge function): it sends the code
 * with the Meta WhatsApp template, then checks it and removes the account.
 */
async function sendBankRemovalOtp(_accountId: string) {
  await new Promise((r) => setTimeout(r, 600));
  return { resendIn: 30 };
}
async function verifyBankRemovalOtp(_accountId: string, code: string) {
  await new Promise((r) => setTimeout(r, 600));
  return code === DEMO_REMOVAL_OTP;
}

export const defaultServices: ProfileServices = {
  lookupIfsc,
  pickDocumentPhoto,
  pickProfilePhoto,
  sendBankRemovalOtp,
  verifyBankRemovalOtp,
};
