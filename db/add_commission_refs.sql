-- ให้แนบรูปอ้างอิงได้หลายรูป (สูงสุด 5) ตอนขอจ้างวาด โดยไม่ลบข้อมูล — ย้ายรูปเดิม (1 รูป/คำขอ) มาไว้ในตารางใหม่ด้วย
-- รันครั้งเดียวใน MySQL Workbench (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
CREATE TABLE commission_references (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  file_path  VARCHAR(255) NOT NULL,
  position   TINYINT NOT NULL DEFAULT 0,
  FOREIGN KEY (request_id) REFERENCES commission_requests(id) ON DELETE CASCADE
);
INSERT INTO commission_references (request_id, file_path, position)
  SELECT id, reference_image_path, 0 FROM commission_requests WHERE reference_image_path IS NOT NULL;
