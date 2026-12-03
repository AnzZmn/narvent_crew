import {Alert} from 'react-native';
import {captureGeotaggedPhoto, GEO_PHOTO_ERROR_TEXT, GeoPhotoError} from './geoPhoto';
import type {LiveAssignment, ProofPhoto} from '../types';

/** Works whose sign-in selfie is taken on Start / Continue work, before the screen opens. */
export const needsSelfieToEnter = (a: LiveAssignment | null | undefined) =>
  !!a?.signInAtStart && (a.signIn.status === 'todo' || a.signIn.status === 'rejected');

/**
 * Front-camera, geotagged sign-in selfie. Resolves null when the worker backs out or the camera /
 * location can't be used (an alert explains why), so callers just stop.
 */
export async function takeSignInSelfie(): Promise<ProofPhoto | null> {
  try {
    return await captureGeotaggedPhoto({source: 'camera', front: true});
  } catch (e) {
    const t = e instanceof GeoPhotoError ? GEO_PHOTO_ERROR_TEXT[e.reason] : {title: 'Something went wrong', body: 'Please try again.'};
    Alert.alert(t.title, t.body);
    return null;
  }
}
