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
  webpush.setVapidDetails('mailto:admin@trackapprove.app', publicVapidKey, privateVapidKey);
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

      // ส่ง Push Notification ไปปลุกมือถือ User ทันที (urgency: high เพื่อทะลุโหมดประหยัดพลังงานเหมือนแอปแชท)
      if (publicVapidKey && privateVapidKey && global.subscriptions.length > 0) {
        const isApproved = status === 'approved';
        const title = lang === 'en'
          ? (isApproved ? '🔔 TrackApprove: Request Approved!' : '🔔 TrackApprove: Request Rejected')
          : (isApproved ? '🔔 TrackApprove: อนุมัติคำขอการติดตามแล้ว!' : '🔔 TrackApprove: คำขอการติดตามถูกปฏิเสธ');
        const body = lang === 'en'
          ? `Tracking request ${id} is now ${status.toUpperCase()}.`
          : `คำขอ ${id} ได้รับการ${isApproved ? 'อนุมัติเรียบร้อยแล้ว' : 'ปฏิเสธ'}`;

        const payload = JSON.stringify({
          title,
          body,
          url: '/user.html',
          tag: 'approval-' + id
        });

        const pushOptions = {
          TTL: 60 * 60,
          headers: {
            Urgency: 'high'
          }
        };

        const results = await Promise.allSettled(
          global.subscriptions.map(sub => webpush.sendNotification(sub, payload, pushOptions))
        );

        // ลบ subscription ที่หมดอายุออกอัตโนมัติ
        global.subscriptions = global.subscriptions.filter((_, idx) => {
          const r = results[idx];
          return !(r.status === 'rejected' && (r.reason?.statusCode === 410 || r.reason?.statusCode === 404));
        });
      }

      return res.status(200).json({ requests: global.requestsStore });
    }
  }

  return res.status(400).json({ error: 'Bad Request' });
};
