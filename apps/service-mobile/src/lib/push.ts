/**
 * Device push notifications (APNs on iOS, FCM on Android) through Expo's push
 * service. Registers the Expo push token against POST /notifications/device-token
 * using the accessToken synced from the Services WebView session.
 */
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://applyfields.onrender.com/api/v1'
).replace(/\/$/, '');

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

let sentToken: string | null = null;
let sentForAuthToken: string | null = null;

function projectId(): string | undefined {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ??
    (Constants as { easConfig?: { projectId?: string } }).easConfig?.projectId
  );
}

/** Asks permission, fetches the Expo push token, and registers it for the signed-in user. */
export async function registerForPush(accessToken: string): Promise<string | null> {
  if (!accessToken || !Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Service bookings & updates',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#0e7bf4',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  const granted = existing.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;

  const id = projectId();
  if (!id) return null;

  let token: string;
  try {
    token = (await Notifications.getExpoPushTokenAsync({ projectId: id })).data;
  } catch {
    return null;
  }

  if (token === sentToken && accessToken === sentForAuthToken) return token;

  try {
    const res = await fetch(`${API_URL}/notifications/device-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        token,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        device_name: Device.modelName ?? null,
      }),
    });
    if (res.ok) {
      sentToken = token;
      sentForAuthToken = accessToken;
    }
  } catch {
    // Ignore transient network failures; next WebView load retries.
  }

  return token;
}

/** Removes the device token on sign-out if a token was registered. */
export async function unregisterPush(accessToken?: string | null): Promise<void> {
  if (!sentToken) return;
  const auth = accessToken || sentForAuthToken;
  if (auth) {
    await fetch(`${API_URL}/notifications/device-token/remove`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth}`,
      },
      body: JSON.stringify({ token: sentToken }),
    }).catch(() => {});
  }
  sentToken = null;
  sentForAuthToken = null;
}
