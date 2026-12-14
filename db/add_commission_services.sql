-- บริการรับวาด (Commission Services) ของศิลปิน โดยไม่ลบข้อมูล
-- รันครั้งเดียวใน MySQL Workbench หลัง add_commission_refs.sql (ถ้ารัน schema.sql + seed.sql ใหม่แล้วไม่ต้องรันไฟล์นี้)
USE artalley;
CREATE TABLE commission_services (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  artist_id   INT NOT NULL,
  name        VARCHAR(60) NOT NULL DEFAULT '',             -- ชื่อบริการ (ไม่บังคับ) เช่น ภาพเหมือนสัตว์เลี้ยง
  art_type    ENUM('digital','physical','mixed') NOT NULL,
  deliveries  SET('digital_file','physical_shipping','pickup') NOT NULL,  -- วิธีส่งที่รับ "สำหรับบริการนี้"
  start_price DECIMAL(10,2) NOT NULL,
  days_min    SMALLINT NOT NULL,
  days_max    SMALLINT NOT NULL,
  position    TINYINT NOT NULL DEFAULT 0,
  FOREIGN KEY (artist_id) REFERENCES artist_profiles(user_id) ON DELETE CASCADE
);
ALTER TABLE artist_profiles ADD COLUMN commission_guidelines TEXT NULL AFTER city;
ALTER TABLE commission_requests MODIFY art_type ENUM('physical','digital','mixed') NULL,
  ADD COLUMN service_id INT NULL AFTER art_type;
-- บริการเริ่มต้นจากข้อมูลเดิม: งานวาดมือ → ส่งพัสดุ/รับเอง · งานดิจิทัล → ส่งไฟล์
INSERT INTO commission_services (artist_id, name, art_type, deliveries, start_price, days_min, days_max, position)
  SELECT user_id, '', 'physical', 'physical_shipping,pickup', GREATEST(commission_min, 1), 7, 14, 0 FROM artist_profiles WHERE offers_physical
  UNION ALL
  SELECT user_id, '', 'digital', 'digital_file', GREATEST(commission_min, 1), 3, 7, 1 FROM artist_profiles WHERE offers_digital;
-- ตัวอย่าง: มะลิ รับเฉพาะงานวาดมือ ส่งได้ทั้งไฟล์ดิจิทัลและพัสดุ เริ่มต้น ฿1,500 ใช้เวลา 7–14 วัน
DELETE FROM commission_services WHERE artist_id = 3;
INSERT INTO commission_services (artist_id, name, art_type, deliveries, start_price, days_min, days_max, position)
  SELECT 3, 'ภาพสีน้ำ: คน สัตว์เลี้ยง ธรรมชาติ', 'physical', 'digital_file,physical_shipping', 1500, 7, 14, 0 FROM artist_profiles WHERE user_id = 3;
UPDATE artist_profiles SET commission_guidelines = 'รับวาดภาพสีน้ำ คน สัตว์เลี้ยง และธรรมชาติ กรุณาแนบรูปอ้างอิงที่ชัดเจน ฉากหลังที่ซับซ้อนอาจมีค่าใช้จ่ายเพิ่ม' WHERE user_id = 3;
