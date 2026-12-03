const CACHE_NAME = 'trackapprove-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// รับ Push Notification จาก Server แม้ปิด Chrome/Safari หรือล็อกหน้าจอมือถืออยู่
self.addEventListener('push', (event) => {
  let data = {
    title: '🔔 TrackApprove: แจ้งเตือนคำขอติดตาม',
    body: 'มีการอัปเดตสถานะคำขอการติดตามของคุณ',
    url: '/user.html',
    tag: 'tracking-alert-' + Date.now()
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      data = Object.assign(data, parsed);
    } catch (e) {
      data.body = event.data.text();
    }
  }

  // รูปแบบการสั่นเหมือนแอปแชท (ตื๊ด-ตื๊ด... ตื๊ด-ตื๊ด)
  const chatVibratePattern = [250, 120, 250, 300, 250, 120, 400];

  const options = {
    body: data.body,
    icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
    badge: 'https://cdn-icons-png.flaticon.com/512/1827/1827347.png',
    vibrate: chatVibratePattern,
    tag: data.tag || 'tracking-status-alert',
    renotify: true,          // บังคับให้เด้งแบนเนอร์ + สั่น + ส่งเสียงซ้ำทุกครั้งแม้มีแจ้งเตือนเก่าค้างอยู่
    requireInteraction: true, // ค้างแบนเนอร์ไว้บนหน้าจอจนกว่าผู้ใช้จะเห็นหรือปัดออก
    silent: false,            // บังคับใช้เสียงแจ้งเตือนของระบบมือถือ
    timestamp: Date.now(),
    data: { url: data.url || '/user.html' },
    actions: [
      { action: 'open', title: 'เปิดดูทันที / Open' },
      { action: 'dismiss', title: 'ปิด / Close' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// เมื่อผู้ใช้แตะที่แบนเนอร์แจ้งเตือนบนมือถือ
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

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
