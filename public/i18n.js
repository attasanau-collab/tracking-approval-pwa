const TRANSLATIONS = {
  th: {
    app_title: "ระบบอนุมัติคำขอการติดตาม",
    app_subtitle: "เลือกบทบาทผู้ใช้งานเพื่อเข้าสู่ระบบ",
    role_admin: "ผู้ดูแลระบบ (Admin)",
    role_admin_desc: "ตรวจสอบและกดอนุมัติคำขอการติดตาม",
    role_user: "ผู้ใช้งานทั่วไป (User)",
    role_user_desc: "ส่งคำขอและรับแจ้งเตือนเด้ง + เสียง + สั่นบนมือถือ",
    username_label: "ชื่อผู้ใช้งาน / รหัสพนักงาน",
    username_placeholder: "เช่น user01 หรือ admin",
    password_label: "รหัสผ่าน",
    password_placeholder: "กรอกรหัสผ่าน (ทดสอบ: 1234)",
    btn_login: "เข้าสู่ระบบ",
    logout: "ออกจากระบบ",
    admin_panel: "แผงควบคุมผู้ดูแลระบบ (Admin)",
    user_panel: "หน้าต่างผู้ใช้งาน (User)",
    enable_notify_btn: "เปิดรับแจ้งเตือนบนมือถือ (เสียง + สั่น)",
    notify_enabled: "พร้อมรับแจ้งเตือนเสียงและสั่นแล้ว",
    notify_unsupported: "อุปกรณ์นี้ไม่รองรับ Web Push (หากใช้ iPhone ต้องกด Add to Home Screen ก่อน)",
    ios_guide_title: "วิธีตั้งค่าให้ iPhone เด้งเตือนมีเสียงและสั่นเหมือน LINE:",
    ios_step_1: "1. กดปุ่ม 'แชร์' (Share) ที่แถบด้านล่างของ Safari",
    ios_step_2: "2. เลือก 'เพิ่มไปยังหน้าจอโฮม' (Add to Home Screen)",
    ios_step_3: "3. ปิด Safari แล้วเปิดแอปจากไอคอนบนหน้าจอโฮม จากนั้นกดปุ่มเปิดรับแจ้งเตือน",
    android_guide_title: "คำแนะนำสำหรับมือถือ Android:",
    android_guide_desc: "กดปุ่ม 'เปิดรับแจ้งเตือนบนมือถือ' ด้านบนแล้วกด อนุญาต (Allow) จากนั้นสามารถปิด Chrome หรือล็อกหน้าจอได้ ระบบจะยังเด้งเตือนพร้อมเสียงและสั่นเหมือนแชท",
    request_tracking_btn: "ส่งคำขออนุญาตติดตามใหม่",
    pending_requests: "รายการคำขออนุมัติการติดตาม",
    approve_btn: "อนุมัติคำขอ",
    reject_btn: "ปฏิเสธ",
    status_pending: "รออนุมัติ",
    status_approved: "อนุมัติแล้ว",
    status_rejected: "ปฏิเสธแล้ว",
    test_alert_btn: "ทดสอบเด้งเตือน + เสียง + สั่น",
    requester: "ผู้ขอติดตาม",
    detail: "รายละเอียด",
    no_requests: "ยังไม่มีรายการคำขอ",
    req_sample_detail: "ขออนุญาตติดตามพิกัดและสถานะงานภาคสนาม",
    push_server_status: "สถานะเชื่อมต่อ Push Server:"
  },
  en: {
    app_title: "Tracking Approval System",
    app_subtitle: "Select your role to sign in",
    role_admin: "Administrator (Admin)",
    role_admin_desc: "Review and approve tracking requests",
    role_user: "Standard User (User)",
    role_user_desc: "Submit requests & get mobile banner, sound & vibration alerts",
    username_label: "Username / Staff ID",
    username_placeholder: "e.g., user01 or admin",
    password_label: "Password",
    password_placeholder: "Enter password (demo: 1234)",
    btn_login: "Sign In",
    logout: "Sign Out",
    admin_panel: "Admin Approval Dashboard",
    user_panel: "User Tracking Portal",
    enable_notify_btn: "Enable Mobile Alerts (Sound + Vibrate)",
    notify_enabled: "Mobile Sound & Vibration Alerts Active",
    notify_unsupported: "Web Push unsupported (On iPhone, tap Add to Home Screen first)",
    ios_guide_title: "How to enable LINE-style Sound & Vibration alerts on iPhone:",
    ios_step_1: "1. Tap the 'Share' icon at the bottom of Safari",
    ios_step_2: "2. Select 'Add to Home Screen'",
    ios_step_3: "3. Open the app from your Home Screen icon and tap Enable Mobile Alerts",
    android_guide_title: "Android Mobile Tip:",
    android_guide_desc: "Tap 'Enable Mobile Alerts' above and tap Allow. Even after closing Chrome or locking your phone, alerts will pop up with sound & vibration.",
    request_tracking_btn: "Submit New Tracking Request",
    pending_requests: "Tracking Approval Requests",
    approve_btn: "Approve",
    reject_btn: "Reject",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    test_alert_btn: "Test Banner + Sound + Vibrate",
    requester: "Requester",
    detail: "Details",
    no_requests: "No requests found",
    req_sample_detail: "Requesting permission for field location & status tracking",
    push_server_status: "Push Server Status:"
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
