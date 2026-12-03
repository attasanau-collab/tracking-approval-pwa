# ระบบอนุมัติคำขอการติดตาม (Tracking Approval PWA)

รองรับการแยกสิทธิ์ **Admin / User**, ระบบสลับภาษา **ไทย (TH) / อังกฤษ (EN)** และ **Web Push Notification + เสียงแจ้งเตือนบนมือถือ** (ทำงานแม้ปิดเบราว์เซอร์ Chrome หรือ Safari)

## โครงสร้างโปรเจกต์
- `public/index.html` — หน้า Login เลือกฝั่ง Admin / User พร้อมตัวสลับภาษา
- `public/admin.html` — หน้า Dashboard สำหรับ Admin กดอนุมัติ/ปฏิเสธคำขอ
- `public/user.html` — หน้าสำหรับ User ส่งคำขอติดตามและเปิดรับการแจ้งเตือนเสียง
- `public/sw.js` — Service Worker รับแจ้งเตือนเบื้องหลังเมื่อปิดแอปหรือปิด Chrome
- `public/manifest.json` — ตั้งค่า PWA สำหรับติดตั้งลงหน้าจอมือถือ Android และ iOS
- `public/i18n.js` — ไฟล์แยกภาษา (TH / EN)
- `api/push.js` & `api/requests.js` — Vercel Serverless Functions สำหรับยิง Push Notification

## ขั้นตอนการนำขึ้น Git และ Deploy บน Vercel

1. **สร้าง VAPID Keys** (เพื่อให้ส่ง Push Notification ข้ามเครื่องได้แม้ปิดเบราว์เซอร์):
   รันคำสั่งใน Terminal:
   ```bash
   npx web-push generate-vapid-keys
   ```
   จะได้ค่า `Public Key` และ `Private Key`

2. **อัปโหลดขึ้น GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial tracking approval PWA"
   git branch -M main
   git remote add origin <URL_REPO_ของคุณ>
   git push -u origin main
   ```

3. **ตั้งค่าบน Vercel**:
   - Import โปรเจกต์จาก GitHub เข้า Vercel
   - ไปที่ **Settings > Environment Variables** แล้วเพิ่มค่า 2 ตัว:
     - `VAPID_PUBLIC_KEY` = (ค่า Public Key ที่ได้จากข้อ 1)
     - `VAPID_PRIVATE_KEY` = (ค่า Private Key ที่ได้จากข้อ 1)
   - กด **Redeploy** 1 ครั้ง

## วิธีใช้งานบนมือถือให้แจ้งเตือนมีเสียงแม้ปิด Chrome/Safari
- **Android (Chrome)**: เปิดเว็บ > เข้าฝั่ง User > กดปุ่ม **"เปิดรับการแจ้งเตือนและเสียง"** > กด Allow (อนุญาต) จากนั้นปิด Chrome ได้เลย เมื่อ Admin กดอนุมัติ มือถือจะเด้งแจ้งเตือนพร้อมเสียงทันที
- **iPhone / iPad (iOS 16.4+)**: เปิดผ่าน Safari > กดปุ่ม **Share (แชร์)** > เลือก **Add to Home Screen (เพิ่มไปยังหน้าจอโฮม)** > เปิดแอปจากไอคอนบนหน้าจอโฮมแล้วกดเปิดรับการแจ้งเตือน
