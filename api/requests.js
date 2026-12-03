const nodemailer = require('nodemailer');

global.requestsStore = global.requestsStore || [];

function createGmailTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

async function sendGmailNotification({ to, subject, html }) {
  const transporter = createGmailTransporter();
  if (!transporter) {
    return {
      ok: false,
      error: 'ยังไม่ได้ตั้งค่า GMAIL_USER และ GMAIL_APP_PASSWORD ใน Vercel Environment Variables'
    };
  }
  if (!to) {
    return { ok: false, error: 'ไม่พบอีเมลปลายทางของ User' };
  }

  try {
    await transporter.sendMail({
      from: `"TrackApprove Alert" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
      headers: {
        'X-Priority': '1 (Highest)',
        'X-MSMail-Priority': 'High',
        'Importance': 'High'
      }
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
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
    const { action, request, id, status, lang, email, username } = req.body || {};

    if (action === 'create' && request) {
      global.requestsStore.unshift(request);
      return res.status(201).json({ requests: global.requestsStore });
    }

    if (action === 'test_email') {
      const subject = lang === 'en'
        ? '🔔 [TrackApprove] Test Gmail Push Notification'
        : '🔔 [TrackApprove] ทดสอบการแจ้งเตือนผ่าน Gmail';
      const html = `
        <div style="font-family:sans-serif;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="color:#16a34a;margin-top:0;">🔔 ระบบแจ้งเตือนผ่าน Gmail พร้อมใช้งาน</h2>
          <p>สวัสดีคุณ <b>${username || 'User'}</b>,</p>
          <p>หากคุณเห็นข้อความนี้เด้งบนมือถือ แสดงว่าระบบพร้อมแจ้งเตือนทันทีที่ Admin กดอนุมัติคำขอติดตามแล้ว</p>
        </div>
      `;
      const result = await sendGmailNotification({ to: email, subject, html });
      return res.status(200).json({
        emailSent: result.ok,
        emailError: result.error,
        sentTo: email
      });
    }

    if (action === 'update' && id && status) {
      let targetReq = global.requestsStore.find(r => r.id === id);
      global.requestsStore = global.requestsStore.map(r =>
        r.id === id ? { ...r, status } : r
      );

      const isApproved = status === 'approved';
      const subject = lang === 'en'
        ? (isApproved
            ? `✅ [Approved] Tracking Request ${id}`
            : `❌ [Rejected] Tracking Request ${id}`)
        : (isApproved
            ? `✅ [อนุมัติแล้ว] คำขอการติดตาม ${id}`
            : `❌ [ปฏิเสธ] คำขอการติดตาม ${id}`);

      const statusBadgeColor = isApproved ? '#16a34a' : '#dc2626';
      const statusLabel = lang === 'en'
        ? (isApproved ? 'APPROVED' : 'REJECTED')
        : (isApproved ? 'อนุมัติคำขอการติดตามแล้ว' : 'ปฏิเสธคำขอการติดตาม');

      const html = `
        <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #cbd5e1;border-radius:14px;">
          <h2 style="margin-top:0;color:#0f172a;">🔔 แจ้งเตือนสถานะคำขอการติดตาม</h2>
          <div style="display:inline-block;background:${statusBadgeColor};color:#fff;padding:6px 14px;border-radius:999px;font-weight:bold;margin-bottom:16px;">
            ${statusLabel}
          </div>
          <p><b>รหัสคำขอ:</b> ${id}</p>
          <p><b>ผู้ขอติดตาม:</b> ${targetReq?.username || '-'}</p>
          <p><b>รายละเอียด:</b> ${targetReq?.detail || '-'}</p>
          <p><b>เวลาดำเนินการ:</b> ${new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;" />
          <p style="font-size:12px;color:#64748b;">ข้อความอัตโนมัติจากระบบ TrackApprove</p>
        </div>
      `;

      const result = await sendGmailNotification({
        to: targetReq?.email,
        subject,
        html
      });

      return res.status(200).json({
        requests: global.requestsStore,
        emailSent: result.ok,
        emailError: result.error,
        sentTo: targetReq?.email || ''
      });
    }
  }

  return res.status(400).json({ error: 'Bad Request' });
};
