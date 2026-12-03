const webpush = require('web-push');

global.subscriptions = global.subscriptions || [];

const publicVapidKey = process.env.VAPID_PUBLIC_KEY || '';
const privateVapidKey = process.env.VAPID_PRIVATE_KEY || '';

if (publicVapidKey && privateVapidKey) {
  webpush.setVapidDetails(
    'mailto:admin@trackapprove.app',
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
    const { action, subscription, username } = req.body || {};

    if (action === 'subscribe' && subscription && subscription.endpoint) {
      const idx = global.subscriptions.findIndex(s => s.endpoint === subscription.endpoint);
      if (idx >= 0) {
        global.subscriptions[idx] = { ...subscription, username };
      } else {
        global.subscriptions.push({ ...subscription, username });
      }
      return res.status(201).json({ success: true, count: global.subscriptions.length });
    }
  }

  return res.status(400).json({ error: 'Invalid request' });
};
