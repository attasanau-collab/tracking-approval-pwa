const webpush = require('web-push');

global.requestsStore = global.requestsStore || [
  {
    id: 'REQ-10001',
    username: 'user01',
    detail: 'ขออนุญาตติดตามพิกัดและสถานะงานภาคสนาม',
    status: 'pending',
    createdAt: '10:30:00'
  }
];
global.subscriptions = global.subscriptions || [];

const publicVapidKey = process.env.VAPID_PUBLIC_KEY || '';
const privateVapidKey = process.env.VAPID_PRIVATE_KEY || '';

if (publicVapidKey && privateVapidKey) {
  webpush.setVapidDetails('mailto:admin@example.com', publicVapidKey, privateVapidKey);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    return res.status(200).json({ requests: global.requestsStore });
  }

  if (req.method === 'POST') {
    const { action, request, id, status, lang } = req.body || {};

    if (action === 'create' && request) {
      global.requestsStore.unshift(request);
      return res.status(201).json({ requests: global.requestsStore });
    }

    if (action === 'update' && id && status) {
      global.requestsStore = global.requestsStore.map(r =>
        r.id === id ? { ...r, status } : r
      );

      // ส่ง Web Push Notification ไปยังมือถือ User ทันที (แจ้งเตือนแม้ปิด Chrome/Safari)
      if (publicVapidKey && privateVapidKey && global.subscriptions.length > 0) {
        const isApproved = status === 'approved';
        const title = lang === 'en'
          ? (isApproved ? 'Tracking Request Approved' : 'Tracking Request Rejected')
          : (isApproved ? 'อนุมัติคำขอการติดตามแล้ว' : 'คำขอการติดตามถูกปฏิเสธ');
        const body = lang === 'en'
          ? `Request ${id} has been ${status}.`
          : `รายการ ${id} สถานะ: ${isApproved ? 'อนุมัติแล้ว' : 'ปฏิเสธแล้ว'}`;

        const payload = JSON.stringify({ title, body, url: '/user.html' });
        await Promise.allSettled(
          global.subscriptions.map(sub => webpush.sendNotification(sub, payload))
        );
      }

      return res.status(200).json({ requests: global.requestsStore });
    }
  }

  return res.status(400).json({ error: 'Bad Request' });
};
