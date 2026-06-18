import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { API } from './api';
import { openArticle } from './navigation/ref';

// How notifications behave while the app is in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupAndroidChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('breaking', {
      name: 'الأخبار العاجلة',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#7a26c1',
      sound: 'default',
    });
  }
}

// Ask permission, get the device push token (FCM/APNs), send it to the server.
// Fails silently until Firebase credentials are configured in the native build.
export async function registerForPush(): Promise<void> {
  try {
    await setupAndroidChannel();

    // Ask permission (needed for local + remote notifications, on device and simulator).
    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== 'granted') return;

    // The remote push token only works on a real device with Firebase configured.
    if (!Device.isDevice) return;

    const tokenResp = await Notifications.getDevicePushTokenAsync();
    const token = tokenResp?.data;
    if (!token) return;

    await fetch(`${API}/register-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: String(token), platform: Platform.OS }),
    });
  } catch {
    // no Firebase config / denied permission — ignore
  }
}

function route(resp: Notifications.NotificationResponse | null) {
  const data = resp?.notification.request.content.data as { postId?: string } | undefined;
  if (data?.postId) openArticle(String(data.postId));
}

// Wire up: app opened from a notification + taps while running.
export function attachNotificationRouting(): () => void {
  Notifications.getLastNotificationResponseAsync().then(route).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(route);
  return () => sub.remove();
}

// DEV helper: fire a local notification (no server/credentials needed) to test the tap→article flow.
export async function fireTestNotification(postId: string, title: string) {
  await setupAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'عاجل', body: title, data: { postId } },
    trigger: { seconds: 2, channelId: 'breaking' } as any,
  });
}
