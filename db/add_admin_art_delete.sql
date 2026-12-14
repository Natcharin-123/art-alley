-- บันทึกประวัติเมื่อแอดมินลบผลงานของศิลปิน โดยไม่ลบข้อมูล
-- รันครั้งเดียวใน MySQL Workbench หลัง add_sub_subjects.sql (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
ALTER TABLE admin_audit MODIFY action ENUM('act_as','suspend','unsuspend','role','hide','unhide','report','payout','tag_approve','tag_reject','tag_delete','art_delete') NOT NULL;
