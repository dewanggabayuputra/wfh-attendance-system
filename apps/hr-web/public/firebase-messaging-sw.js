importScripts(
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js'
);

importScripts(
  'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js'
);

const firebaseConfig = Object.fromEntries(
  new URL(self.location.href).searchParams.entries(),
);

firebase.initializeApp(firebaseConfig);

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