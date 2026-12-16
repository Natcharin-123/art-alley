# สิ่งที่เปลี่ยนจากเวอร์ชันก่อนหน้า (รอบเสริมความปลอดภัย)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `backend/server.js` | บังคับ `JWT_SECRET` ยาว >= 32 ตัวอักษร ไม่งั้นไม่เริ่มทำงาน; เพิ่ม `helmet` + CSP; เพิ่ม rate limit 20 ครั้ง/15 นาที ที่ login, register, forgot, reset |
| `backend/middleware/auth.js` | ลบค่าเริ่มต้น `dev-secret-change-me` (ไม่มี secret สำรองที่เดาได้อีกต่อไป) |
| `backend/routes/auth.js` | `devLink` (ลิงก์รีเซ็ตรหัส) ส่งกลับเฉพาะเมื่อ `NODE_ENV=development` (เดิมส่งทุกกรณีที่ไม่ใช่ production) |
| `frontend/js/app.js` | ปุ่ม "ลองใหม่" เปลี่ยนจาก `onclick` เป็น `data-act="reload"` เพราะ CSP ของ helmet บล็อก inline handler |
| `backend/package.json` | เพิ่ม `helmet`, `express-rate-limit` |
| `backend/.env.example` | อธิบายข้อกำหนด JWT_SECRET และ `NODE_ENV=development` |

## วิธีรันหลังอัปเดต
1. `cd backend && npm install`  (ใช้ `npm install` ไม่ใช่ `npm ci` เพราะ package-lock ยังไม่ได้อัปเดต)
2. คัดลอก `.env.example` เป็น `.env` แล้วตั้ง `JWT_SECRET` ใหม่ + รหัส MySQL
3. `npm start` แล้วเปิด http://localhost:3000
4. commit `package-lock.json` ที่ได้ใหม่ด้วย
