# TrackApprove — ระบบอนุมัติคำขอการติดตาม (แจ้งเตือนผ่าน Gmail)

ระบบ Login แยกฝั่ง **Admin / User** พร้อมสลับภาษา **TH / EN** และส่งอีเมลแจ้งเตือนเข้า **Gmail** ของ User ทันทีที่ Admin กดอนุมัติ ทำให้แอป Gmail บนมือถือ (ทั้ง iPhone และ Android) เด้งป๊อปอัพ พร้อมเสียงและสั่นอัตโนมัติแม้ปิดหน้าเว็บไปแล้ว

## วิธีสร้างรหัสผ่านแอปของ Gmail (App Password)
1. เข้าไปที่บัญชี Google ของคุณ: https://myaccount.google.com/security
2. เปิดใช้งาน **การยืนยันแบบ 2 ขั้นตอน (2-Step Verification)**
3. ค้นหาเมนู **รหัสผ่านสำหรับแอป (App Passwords)**
4. ตั้งชื่อแอป เช่น `TrackApprove` แล้วกดสร้าง จะได้รหัสผ่าน 16 หลัก (เช่น `abcd efgh ijkl mnop`)

## ขั้นตอนนำขึ้น Git และ Vercel
1. Push โค้ดนี้ขึ้น GitHub Repository
2. Import โปรเจกต์เข้า **Vercel**
3. ไปที่ **Settings > Environment Variables** ของโปรเจกต์บน Vercel แล้วเพิ่มตัวแปร 2 ตัว:
   - `GMAIL_USER` = อีเมล Gmail ที่ใช้ส่งออก (เช่น `yourcompany@gmail.com`)
   - `GMAIL_APP_PASSWORD` = รหัสผ่าน App Password 16 หลักที่ได้จากขั้นตอนด้านบน
4. กด **Redeploy** 1 ครั้ง

## วิธีใช้งาน
1. **ฝั่ง User**: เข้าหน้า Login เลือก **User** > ใส่ชื่อและ **อีเมล Gmail ที่ต้องการให้แจ้งเตือน** > กดส่งคำขอติดตาม (สามารถกดปุ่ม *"ทดสอบส่งเมลแจ้งเตือนเข้า Gmail ทันที"* เพื่อเช็กเสียงและป๊อปอัพบนมือถือได้เลย)
2. **ฝั่ง Admin**: เข้าหน้า Login เลือก **Admin** > กดปุ่ม **"อนุมัติ & ส่งแจ้งเตือน Gmail"** ระบบจะส่งอีเมลเข้า Gmail ของ User คนนั้นทันที
