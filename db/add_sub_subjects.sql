-- ให้ศิลปินเพิ่มหัวข้อย่อยเองได้ตอนลงผลงาน (เช่น สัตว์ → กระต่าย) โดยไม่ลบข้อมูล
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE tags ADD COLUMN created_by INT NULL AFTER slug;
-- หัวข้อย่อยที่ศิลปินเพิ่ม: ใช้กับผลงานได้ทันที แต่เป็นปุ่มตัวกรองในหน้าสำรวจเมื่อแอดมินอนุมัติ
ALTER TABLE tags ADD COLUMN status ENUM('approved','pending','rejected') NOT NULL DEFAULT 'approved' AFTER created_by,
                 ADD COLUMN created_at DATETIME NULL AFTER status;
UPDATE tags SET status = 'pending', created_at = NOW() WHERE created_by IS NOT NULL;
ALTER TABLE admin_audit MODIFY action ENUM('act_as','suspend','unsuspend','role','hide','unhide','report','payout','tag_approve','tag_reject','tag_delete') NOT NULL;
