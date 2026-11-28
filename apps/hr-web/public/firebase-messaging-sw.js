importScripts(
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js'
);

importScripts(
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js'
);

firebase.initializeApp({
    apiKey: "AIzaSyBTeKJNP_AtaWCawSDyVovUuOuKOf1oyKk",
    authDomain: "wfh-attendance-system-197d9.firebaseapp.com",
    projectId: "wfh-attendance-system-197d9",
    storageBucket: "wfh-attendance-system-197d9.firebasestorage.app",
    messagingSenderId: "2645183769",
    appId: "1:2645183769:web:d94a4202f31890e660c988"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('Background message received:', payload);

  const data = payload.data || {};

  self.registration.showNotification(
    data.title || 'HR Notification',
    {
      body: data.body || 'An employee profile was updated',
      icon: '/favicon.ico',
      data: {
        url: data.url || '/',
        eventId: data.eventId || '',
      },
    },
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const url = event.notification.data?.url || '/';

  event.waitUntil(
    clients.openWindow(url),
  );
});