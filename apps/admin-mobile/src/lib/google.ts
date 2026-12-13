/**
 * Google account picker → ID token for POST /auth/social-login. Same setup as apps/mobile/src/lib/auth.tsx:
 * Android sends the WEB client ID; Google matches the app to its Android OAuth client by package name + SHA-1.
 */
import { Platform } from 'react-native';

type GoogleSignInLib = typeof import('@react-native-google-signin/google-signin');

// Public OAuth client IDs (not secrets), set per build profile in eas.json.
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

// The native module throws on import where it isn't built in (Expo Go, web).
let lib: GoogleSignInLib | null = null;
try {
  if (Platform.OS !== 'web') lib = require('@react-native-google-signin/google-signin') as GoogleSignInLib;
} catch {
  lib = null;
}

/** Show the Google button only when this build can finish a sign-in (iOS also needs its own client ID). */
export const googleSignInAvailable =
  !!lib && !!WEB_CLIENT_ID && (Platform.OS === 'android' || !!IOS_CLIENT_ID);

if (googleSignInAvailable) {
  lib!.GoogleSignin.configure({ webClientId: WEB_CLIENT_ID, ...(IOS_CLIENT_ID ? { iosClientId: IOS_CLIENT_ID } : {}) });
}

/** Opens the account picker. `error: 'cancelled'` when the user backed out. */
export async function googleIdToken(): Promise<{ idToken: string } | { error: string }> {
  if (!googleSignInAvailable) return { error: 'Google sign-in is not available in this version of the app.' };
  const { GoogleSignin, isCancelledResponse, isErrorWithCode, statusCodes } = lib!;
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (isCancelledResponse(result)) return { error: 'cancelled' };
    const idToken = result.data.idToken;
    return idToken ? { idToken } : { error: 'Google did not return a sign-in token. Please try again.' };
  } catch (err) {
    if (isErrorWithCode(err)) {
      if (err.code === statusCodes.IN_PROGRESS) return { error: 'cancelled' };
      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return { error: 'Google Play services is missing or out of date on this phone.' };
      }
    }
    return { error: 'Could not open Google sign-in. Please try again.' };
  }
}

/** Next tap shows the account picker again instead of silently reusing the last account. */
export async function googleSignOut(): Promise<void> {
  if (googleSignInAvailable) await lib!.GoogleSignin.signOut().catch(() => {});
}
