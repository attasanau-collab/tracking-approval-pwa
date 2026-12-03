const webpush = require('web-push');

// เก็บ subscription ชั่วคราวใน Memory (สำหรับ Production แนะนำให้ผูก Vercel KV / Supabase)
global.subscriptions = global.subscriptions || [];

const publicVapidKey = process.env.VAPID_PUBLIC_KEY || '';
const privateVapidKey = process.env.VAPID_PRIVATE_KEY || '';

if (publicVapidKey && privateVapidKey) {
  webpush.setVapidDetails(
    'mailto:admin@example.com',
    publicVapidKey,
    privateVapidKey
  );
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET' && req.query.action === 'vapidPublicKey') {
    return res.status(200).json({ publicKey: publicVapidKey });
  }

  if (req.method === 'POST') {
    const { action, subscription, username, title, body } = req.body || {};

    if (action === 'subscribe' && subscription) {
      const exists = global.subscriptions.find(s => s.endpoint === subscription.endpoint);
      if (!exists) {
        global.subscriptions.push({ ...subscription, username });
      }
      return res.status(201).json({ success: true, count: global.subscriptions.length });
    }

    if (action === 'notify') {
      if (!publicVapidKey || !privateVapidKey) {
        return res.status(200).json({
          success: false,
          message: 'VAPID keys not configured in Vercel Environment Variables yet.'
        });
      }

      const payload = JSON.stringify({
        title: title || 'อนุมัติคำขอติดตามแล้ว / Request Approved',
        body: body || 'Admin ได้ดำเนินการอนุมัติคำขอการติดตามของคุณแล้ว',
        url: '/user.html'
      });

      const results = await Promise.allSettled(
        global.subscriptions.map(sub => webpush.sendNotification(sub, payload))
      );

      return res.status(200).json({ success: true, sent: results.length });
    }
  }

  return res.status(400).json({ error: 'Invalid request' });
};
