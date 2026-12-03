const TRANSLATIONS = {
  th: {
    app_title: "ระบบอนุมัติคำขอการติดตาม",
    app_subtitle: "เลือกบทบาทผู้ใช้งานเพื่อเข้าสู่ระบบ",
    role_admin: "ผู้ดูแลระบบ (Admin)",
    role_admin_desc: "ตรวจสอบและกดอนุมัติคำขอการติดตาม",
    role_user: "ผู้ใช้งานทั่วไป (User)",
    role_user_desc: "ส่งคำขอติดตามและรับแจ้งเตือนเสียงบนมือถือ",
    username_label: "ชื่อผู้ใช้งาน / รหัสพนักงาน",
    username_placeholder: "เช่น user01 หรือ admin",
    password_label: "รหัสผ่าน",
    password_placeholder: "กรอกรหัสผ่าน (ทดสอบ: 1234)",
    btn_login: "เข้าสู่ระบบ",
    logout: "ออกจากระบบ",
    admin_panel: "แผงควบคุมผู้ดูแลระบบ (Admin)",
    user_panel: "หน้าต่างผู้ใช้งาน (User)",
    enable_notify_btn: "เปิดรับการแจ้งเตือนและเสียง (สำคัญ)",
    notify_enabled: "เปิดรับแจ้งเตือนบนอุปกรณ์นี้แล้ว",
    notify_unsupported: "เบราว์เซอร์ไม่รองรับ Push (iOS ต้องกด Add to Home Screen ก่อน)",
    ios_hint: "สำหรับ iPhone (iOS): กดปุ่ม Share (แชร์) ด้านล่าง แล้วเลือก 'เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)' จากนั้นเปิดแอปจากหน้าจอโฮมเพื่อรับเสียงแจ้งเตือนแม้ปิด Safari/Chrome",
    request_tracking_btn: "ส่งคำขออนุญาตติดตามใหม่",
    pending_requests: "รายการคำขออนุมัติการติดตาม",
    approve_btn: "อนุมัติคำขอ",
    reject_btn: "ปฏิเสธ",
    status_pending: "รออนุมัติ",
    status_approved: "อนุมัติแล้ว",
    status_rejected: "ปฏิเสธแล้ว",
    test_sound_btn: "ทดสอบเสียงแจ้งเตือน",
    requester: "ผู้ขอติดตาม",
    detail: "รายละเอียด",
    time: "เวลา",
    no_requests: "ยังไม่มีรายการคำขอ",
    req_sample_detail: "ขออนุญาตติดตามพิกัดและสถานะงานภาคสนาม"
  },
  en: {
    app_title: "Tracking Approval System",
    app_subtitle: "Select your role to sign in",
    role_admin: "Administrator (Admin)",
    role_admin_desc: "Review and approve tracking requests",
    role_user: "Standard User (User)",
    role_user_desc: "Request tracking & receive mobile sound alerts",
    username_label: "Username / Staff ID",
    username_placeholder: "e.g., user01 or admin",
    password_label: "Password",
    password_placeholder: "Enter password (demo: 1234)",
    btn_login: "Sign In",
    logout: "Sign Out",
    admin_panel: "Admin Approval Dashboard",
    user_panel: "User Tracking Portal",
    enable_notify_btn: "Enable Background Sound Alerts",
    notify_enabled: "Push Notifications Active on This Device",
    notify_unsupported: "Push unsupported (On iOS, tap Add to Home Screen first)",
    ios_hint: "For iPhone (iOS): Tap the Share button below, select 'Add to Home Screen', then open the app from your Home Screen to receive sound alerts even when closed.",
    request_tracking_btn: "Submit New Tracking Request",
    pending_requests: "Tracking Approval Requests",
    approve_btn: "Approve",
    reject_btn: "Reject",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    test_sound_btn: "Test Alert Sound",
    requester: "Requester",
    detail: "Details",
    time: "Time",
    no_requests: "No requests found",
    req_sample_detail: "Requesting permission for field location & status tracking"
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
