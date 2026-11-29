import { getToken, onMessage } from 'firebase/messaging';
import { firebaseConfig, getFirebaseMessaging } from '../lib/firebase';

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export async function registerPushNotification() {
  const messaging = await getFirebaseMessaging();

  if (!messaging) {
    throw new Error('Browser does not support Firebase Messaging');
  }

  const permission = await Notification.requestPermission();

  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted');
  }

  const serviceWorkerUrl = new URL(
    '/firebase-messaging-sw.js',
    window.location.origin,
  );
  serviceWorkerUrl.search = new URLSearchParams(firebaseConfig).toString();
  const serviceWorkerRegistration = await navigator.serviceWorker.register(
    serviceWorkerUrl.toString(),
  );

  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration,
  });

  if (!token) {
    throw new Error('Failed to obtain Firebase token');
  }

  return token;
}

export async function listenForegroundMessages(
  callback: (payload: unknown) => void,
) {
  const messaging = await getFirebaseMessaging();

  if (!messaging) return;

  return onMessage(messaging, callback);
}