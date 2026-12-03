self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// รับ Push Notification แม้ปิดเบราว์เซอร์ Chrome/Safari แล้ว
self.addEventListener('push', (event) => {
  let data = {
    title: 'คำขออนุมัติการติดตาม / Tracking Approval',
    body: 'มีรายการอัปเดตสถานะคำขอติดตามของคุณ',
    url: '/user.html'
  };

  if (event.data) {
    try {
      data = Object.assign(data, event.data.json());
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
    badge: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
    vibrate: [300, 100, 300, 100, 300],
    requireInteraction: true,
    silent: false, // บังคับให้ระบบมือถือส่งเสียงแจ้งเตือนตามการตั้งค่าของเครื่อง
    data: { url: data.url || '/user.html' },
    actions: [
      { action: 'open', title: 'เปิดดูรายละเอียด / Open' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/user.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
