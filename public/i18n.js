const TRANSLATIONS = {
  th: {
    app_title: "ระบบอนุมัติคำขอการติดตาม",
    app_subtitle: "เลือกบทบาทผู้ใช้งานเพื่อเข้าสู่ระบบ (แจ้งเตือนผ่าน Gmail)",
    role_admin: "ผู้ดูแลระบบ (Admin)",
    role_admin_desc: "ตรวจสอบและกดอนุมัติคำขอการติดตาม",
    role_user: "ผู้ใช้งานทั่วไป (User)",
    role_user_desc: "ส่งคำขอติดตามและรับแจ้งเตือนเด้งผ่านแอป Gmail",
    username_label: "ชื่อผู้ใช้งาน / รหัสพนักงาน",
    username_placeholder: "เช่น user01 หรือ admin",
    email_label: "อีเมล Gmail สำหรับรับแจ้งเตือน",
    email_placeholder: "example@gmail.com",
    password_label: "รหัสผ่าน",
    password_placeholder: "กรอกรหัสผ่าน (ทดสอบ: 1234)",
    btn_login: "เข้าสู่ระบบ",
    logout: "ออกจากระบบ",
    admin_panel: "แผงควบคุมผู้ดูแลระบบ (Admin)",
    user_panel: "หน้าต่างผู้ใช้งาน (User)",
    gmail_notify_title: "การแจ้งเตือนผ่านแอป Gmail บนมือถือ",
    gmail_notify_desc: "เมื่อ Admin กดอนุมัติคำขอ ระบบจะส่งอีเมลแจ้งเตือนเข้า Gmail ของคุณทันที แอป Gmail บนมือถือจะเด้งป๊อปอัพ พร้อมเสียงและสั่นอัตโนมัติ (แม้ปิดหน้าเว็บไปแล้ว)",
    request_detail_label: "รายละเอียดคำขอติดตาม",
    request_detail_placeholder: "ระบุรายละเอียดงานหรือพิกัดที่ขอติดตาม...",
    request_tracking_btn: "ส่งคำขออนุญาตติดตามใหม่",
    pending_requests: "รายการคำขออนุมัติการติดตาม",
    approve_btn: "อนุมัติ & ส่งแจ้งเตือน Gmail",
    reject_btn: "ปฏิเสธ & ส่งแจ้งเตือน Gmail",
    status_pending: "รออนุมัติ",
    status_approved: "อนุมัติแล้ว",
    status_rejected: "ปฏิเสธแล้ว",
    test_gmail_btn: "ทดสอบส่งเมลแจ้งเตือนเข้า Gmail ทันที",
    requester: "ผู้ขอติดตาม",
    target_email: "อีเมลแจ้งเตือน",
    detail: "รายละเอียด",
    no_requests: "ยังไม่มีรายการคำขอ",
    req_sample_detail: "ขออนุญาตติดตามพิกัดและสถานะงานภาคสนาม",
    sending_email: "กำลังส่งอีเมลแจ้งเตือนผ่าน Gmail...",
    email_sent_ok: "ส่งอีเมลแจ้งเตือนไปที่ Gmail เรียบร้อยแล้ว!",
    email_sent_fail: "ส่งอีเมลไม่สำเร็จ: กรุณาตรวจสอบการตั้งค่า GMAIL_USER และ GMAIL_APP_PASSWORD บน Vercel"
  },
  en: {
    app_title: "Tracking Approval System",
    app_subtitle: "Select your role to sign in (Gmail Alert Edition)",
    role_admin: "Administrator (Admin)",
    role_admin_desc: "Review and approve tracking requests",
    role_user: "Standard User (User)",
    role_user_desc: "Submit requests & receive Gmail push alerts on mobile",
    username_label: "Username / Staff ID",
    username_placeholder: "e.g., user01 or admin",
    email_label: "Gmail Address for Alerts",
    email_placeholder: "example@gmail.com",
    password_label: "Password",
    password_placeholder: "Enter password (demo: 1234)",
    btn_login: "Sign In",
    logout: "Sign Out",
    admin_panel: "Admin Approval Dashboard",
    user_panel: "User Tracking Portal",
    gmail_notify_title: "Mobile Gmail App Notifications",
    gmail_notify_desc: "When Admin approves your request, an email is sent immediately to your Gmail. Your mobile Gmail app will pop up with sound & vibration even when the browser is closed.",
    request_detail_label: "Tracking Request Details",
    request_detail_placeholder: "Enter location or task details...",
    request_tracking_btn: "Submit New Tracking Request",
    pending_requests: "Tracking Approval Requests",
    approve_btn: "Approve & Notify Gmail",
    reject_btn: "Reject & Notify Gmail",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    test_gmail_btn: "Send Test Alert to Gmail Now",
    requester: "Requester",
    target_email: "Notify Email",
    detail: "Details",
    no_requests: "No requests found",
    req_sample_detail: "Requesting permission for field location & status tracking",
    sending_email: "Sending alert via Gmail...",
    email_sent_ok: "Gmail notification sent successfully!",
    email_sent_fail: "Failed to send email: Please check GMAIL_USER and GMAIL_APP_PASSWORD on Vercel"
  }
};

function getLang() {
  return localStorage.getItem('app_lang') || 'th';
}

function setLang(lang) {
  localStorage.setItem('app_lang', lang);
  applyTranslations();
}

function t(key) {
  const lang = getLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || key;
}

function applyTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

document.addEventListener('DOMContentLoaded', applyTranslations);
