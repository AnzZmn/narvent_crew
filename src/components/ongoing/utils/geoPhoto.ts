import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import type {GeoPoint, ProofPhoto} from '../types';

export type GeoPhotoErrorReason = 'location-permission' | 'camera-permission' | 'no-location';

export class GeoPhotoError extends Error {
  constructor(
    public reason: GeoPhotoErrorReason,
    message: string,
  ) {
    super(message);
  }
}

/** Human copy for each failure, for an Alert. */
export const GEO_PHOTO_ERROR_TEXT: Record<GeoPhotoErrorReason, {title: string; body: string}> = {
  'location-permission': {
    title: 'Location needed',
    body: 'Proof photos are geotagged. Allow location for Narvent in Settings, then try again.',
  },
  'camera-permission': {
    title: 'Camera needed',
    body: 'Allow camera access for Narvent in Settings to take your photo.',
  },
  'no-location': {
    title: "Couldn't get your location",
    body: 'Turn on location (GPS), step outside or near a window, and try again.',
  },
};

type Options = {
  source: 'camera' | 'library';
  /** front camera, for selfies */
  front?: boolean;
  /**
   * default true. false (audit works): attach the GPS fix when there is one, but never fail
   * for lack of location or location permission.
   */
  requireLocation?: boolean;
};

/**
 * Takes (or picks) one photo and tags it with where it was taken.
 * - Camera: the device's GPS fix is required.
 * - Library: the photo's own EXIF GPS is kept when present; the device fix is added too.
 *   At least one of the two is required.
 * Resolves null when the worker cancels. Throws GeoPhotoError otherwise.
 */
export async function captureGeotaggedPhoto({source, front = false, requireLocation = true}: Options): Promise<ProofPhoto | null> {
  const loc = await Location.requestForegroundPermissionsAsync();
  if (!loc.granted && requireLocation) throw new GeoPhotoError('location-permission', 'Location permission denied');

  if (source === 'camera') {
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    if (!cam.granted) throw new GeoPhotoError('camera-permission', 'Camera permission denied');
  }

  // Start the fix while the camera / picker is open so it's ready when the photo is.
  const fix = loc.granted ? Location.getCurrentPositionAsync({accuracy: Location.Accuracy.High}).catch(() => null) : Promise.resolve(null);

  const options: ImagePicker.ImagePickerOptions = {mediaTypes: ['images'], quality: 0.6, exif: true};
  const res =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({
          ...options,
          cameraType: front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
        })
      : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets[0]) return null;

  const asset = res.assets[0];
  const position = await fix;
  const location: GeoPoint | null = position
    ? {latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy}
    : null;
  const photoLocation = exifGps(asset.exif);

  if (requireLocation && (source === 'camera' ? !location : !location && !photoLocation)) {
    throw new GeoPhotoError('no-location', 'No location for the photo');
  }

  return {uri: asset.uri, takenAt: new Date().toISOString(), location, photoLocation, source};
}

/** GPS from EXIF. iOS nests it under "{GPS}"; Android uses flat GPSLatitude / GPSLongitude keys. */
function exifGps(exif?: Record<string, any> | null): GeoPoint | null {
  if (!exif) return null;
  const g = exif['{GPS}'] ?? exif;
  const lat = toNumber(g.Latitude ?? g.GPSLatitude);
  const lon = toNumber(g.Longitude ?? g.GPSLongitude);
  if (lat === null || lon === null) return null;
  const latRef = g.LatitudeRef ?? g.GPSLatitudeRef;
  const lonRef = g.LongitudeRef ?? g.GPSLongitudeRef;
  return {
    latitude: latRef === 'S' ? -Math.abs(lat) : lat,
    longitude: lonRef === 'W' ? -Math.abs(lon) : lon,
  };
}

/** number, numeric string, or "deg/1,min/1,sec/100" rational triple → decimal degrees */
function toNumber(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v !== 'string') return null;
  if (!v.includes('/')) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  const parts = v.split(',').map(p => {
    const [n, d] = p.split('/').map(Number);
    return d ? n / d : NaN;
  });
  if (parts.length !== 3 || parts.some(p => !Number.isFinite(p))) return null;
  return parts[0] + parts[1] / 60 + parts[2] / 3600;
}
