// บัญชีของฉัน: ชื่อ รูปโปรไฟล์ รูปปก (ศิลปิน) รหัสผ่าน และตั้งค่าโปรไฟล์ศิลปิน
const router = require("express").Router();
const pool = require("../config/db");
const { asyncHandler, HttpError, str, toNumber, toInt, parseIdList, bool } = require("../utils/helpers");
const { requireAuth, requireRole } = require("../middleware/auth");
const { imageUpload, storedPath, removeFile } = require("../utils/upload");
const { hashPassword, verifyPassword } = require("../utils/password");

const avatarUpload = imageUpload("avatars");
const coverUpload = imageUpload("covers");
router.use(requireAuth);

// บริการรับวาด: ประเภทงานกับวิธีส่งต้องไปด้วยกัน — งานดิจิทัลส่งเป็นไฟล์เท่านั้น
const ART_TYPES = ["digital", "physical", "mixed"], DELIVERIES = ["digital_file", "physical_shipping", "pickup"];
const TIMES = ["3-7", "7-14", "14-30", "30-60"];
function cleanServices(raw) {
  if (!Array.isArray(raw)) return null;
  if (raw.length < 1) throw new HttpError(400, "เพิ่มบริการรับวาดอย่างน้อย 1 รายการ");
  if (raw.length > 6) throw new HttpError(400, "เพิ่มบริการได้สูงสุด 6 รายการ");
  return raw.map((x, i) => {
    const artType = ART_TYPES.includes(x?.artType) ? x.artType : null;
    if (!artType) throw new HttpError(400, `บริการที่ ${i + 1}: เลือกประเภทงาน`);
    let dels = [...new Set((Array.isArray(x.deliveries) ? x.deliveries : []).filter((d) => DELIVERIES.includes(d)))];
    if (artType === "digital") dels = dels.filter((d) => d === "digital_file");
    if (!dels.length) throw new HttpError(400, `บริการที่ ${i + 1}: เลือกวิธีส่งอย่างน้อย 1 อย่าง`);
    const price = toNumber(x.price);
    if (price === null || price <= 0 || price > 10000000) throw new HttpError(400, `บริการที่ ${i + 1}: ราคาเริ่มต้นไม่ถูกต้อง`);
    if (!TIMES.includes(x.time)) throw new HttpError(400, `บริการที่ ${i + 1}: เลือกเวลาทำโดยประมาณ`);
    const [dmin, dmax] = x.time.split("-").map(Number);
    return { name: str(x.name, 60), artType, dels, price, dmin, dmax, pos: i };
  });
}

router.put("/profile", asyncHandler(async (req, res) => {
  const name = str(req.body.name, 100);
  if (!name) throw new HttpError(400, "กรุณากรอกชื่อ");
  await pool.query("UPDATE users SET display_name = ?, display_name_tr = ? WHERE id = ?", [name, str(req.body.nameTr, 100), req.user.id]);
  res.json({ ok: true });
}));

// อัปโหลดรูปโปรไฟล์ (หน้าเว็บครอปเป็นสี่เหลี่ยมให้แล้ว)
router.put("/avatar", avatarUpload.single("avatar"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "กรุณาเลือกรูป");
  await pool.query("UPDATE users SET avatar_path = ? WHERE id = ?", [storedPath("avatars", req.file), req.user.id]);
  removeFile(req.user.avatar_path);
  res.json({ ok: true });
}));

router.delete("/avatar", asyncHandler(async (req, res) => {
  await pool.query("UPDATE users SET avatar_path = NULL WHERE id = ?", [req.user.id]);
  removeFile(req.user.avatar_path);
  res.json({ ok: true });
}));

// รูปปกหน้าโปรไฟล์ศิลปิน (หน้าเว็บครอปเป็นแถบกว้าง 1600×330 ให้แล้ว)
router.put("/cover", requireRole("artist"), coverUpload.single("cover"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "กรุณาเลือกรูป");
  const [[p]] = await pool.query("SELECT cover_path FROM artist_profiles WHERE user_id = ?", [req.user.id]);
  await pool.query("UPDATE artist_profiles SET cover_path = ? WHERE user_id = ?", [storedPath("covers", req.file), req.user.id]);
  removeFile(p?.cover_path);
  res.json({ ok: true });
}));

router.delete("/cover", requireRole("artist"), asyncHandler(async (req, res) => {
  const [[p]] = await pool.query("SELECT cover_path FROM artist_profiles WHERE user_id = ?", [req.user.id]);
  await pool.query("UPDATE artist_profiles SET cover_path = NULL WHERE user_id = ?", [req.user.id]);
  removeFile(p?.cover_path);
  res.json({ ok: true });
}));

// รหัสผ่านเป็นของบัญชี (ใช้ร่วมกันทั้งโปรไฟล์ลูกค้าและศิลปิน)
router.put("/password", asyncHandler(async (req, res) => {
  const { current, next } = req.body;
  const [[u]] = await pool.query("SELECT password_hash FROM accounts WHERE id = ?", [req.user.account_id]);
  if (!verifyPassword(String(current || ""), u.password_hash)) { const e = new HttpError(400, "รหัสผ่านปัจจุบันไม่ถูกต้อง"); e.code = "wrong_current"; throw e; }
  if (typeof next !== "string" || next.length < 8) throw new HttpError(400, "รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร");
  if (next === current) throw new HttpError(400, "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม");
  await pool.query("UPDATE accounts SET password_hash = ? WHERE id = ?", [hashPassword(next), req.user.account_id]);
  res.json({ ok: true });
}));

// ตั้งค่าโปรไฟล์ศิลปิน (ชื่อ ข้อมูลสตูดิโอ การจัดส่ง ช่องทางโซเชียล) — ฟอร์มเดียวในหน้า "บัญชีของฉัน"
// ---------- ใช้ร่วมกัน: หน้าตั้งค่าบัญชี + แดชบอร์ด (คำขอจ้าง / คำสั่งซื้อ) ----------
function cleanShip(ship = {}) {
  const prep = toInt(ship.prep), tmin = toInt(ship.min), tmax = toInt(ship.max), fee = toNumber(ship.fee), ret = toInt(ship.returns);
  if ([prep, tmin, tmax, ret].some((v) => v === null || v < 0 || v > 60) || fee === null || fee < 0 || fee > 100000) throw new HttpError(400, "ค่าการจัดส่งไม่ถูกต้อง");
  if (prep < 1 || tmin < 1) throw new HttpError(400, "จำนวนวันต้องอย่างน้อย 1");
  if (tmin > tmax) throw new HttpError(400, "ขนส่งเร็วสุดต้องไม่มากกว่าช้าสุด");
  return { prep, tmin, tmax, fee, ret };
}
// แทนที่บริการทั้งหมด · ชื่อเดิมคงคำแปลไว้
async function replaceServices(userId, services) {
  const [old] = await pool.query("SELECT name, name_tr FROM commission_services WHERE artist_id = ?", [userId]);
  const keepTr = new Map(old.filter((o) => o.name && o.name_tr).map((o) => [o.name, o.name_tr]));
  await pool.query("DELETE FROM commission_services WHERE artist_id = ?", [userId]);
  await pool.query("INSERT INTO commission_services (artist_id, name, name_tr, art_type, deliveries, start_price, days_min, days_max, position) VALUES ?",
    [services.map((x) => [userId, x.name, keepTr.get(x.name) || "", x.artType, x.dels.join(","), x.price, x.dmin, x.dmax, x.pos])]);
}
// เงื่อนไข: ข้อความเดิม → คงคำแปล · แก้ข้อความ → ล้างคำแปลเก่า
const saveGuidelines = (userId, raw) => { const g = str(raw, 2000) || null; return pool.query("UPDATE artist_profiles SET commission_guidelines_tr = IF(commission_guidelines <=> ?, commission_guidelines_tr, NULL), commission_guidelines = ? WHERE user_id = ?", [g, g, userId]); };

// PUT /api/me/services { open, services, guidelines } — แก้จากหน้าคำขอจ้างวาด
router.put("/services", requireRole("artist"), asyncHandler(async (req, res) => {
  const services = cleanServices(req.body.services);
  if (!services) throw new HttpError(400, "เพิ่มบริการรับวาดอย่างน้อย 1 รายการ");
  await pool.query("UPDATE artist_profiles SET commission_open = ?, commission_min = ?, offers_physical = ?, offers_digital = ? WHERE user_id = ?",
    [bool(req.body.open), Math.min(...services.map((x) => x.price)), services.some((x) => x.artType !== "digital"), services.some((x) => x.artType === "digital"), req.user.id]);
  if (req.body.guidelines !== undefined) await saveGuidelines(req.user.id, req.body.guidelines);
  await replaceServices(req.user.id, services);
  res.json({ ok: true });
}));
// PUT /api/me/shipping { ship } — แก้จากหน้าคำสั่งซื้อ
router.put("/shipping", requireRole("artist"), asyncHandler(async (req, res) => {
  const { prep, tmin, tmax, fee, ret } = cleanShip(req.body.ship);
  await pool.query("UPDATE artist_profiles SET prep_days = ?, transit_min = ?, transit_max = ?, ship_fee = ?, return_days = ? WHERE user_id = ?", [prep, tmin, tmax, fee, ret, req.user.id]);
  res.json({ ok: true });
}));

router.put("/artist-profile", requireRole("artist"), asyncHandler(async (req, res) => {
  const b = req.body, ship = b.ship || {}, social = b.social || {};
  if (b.name !== undefined) {
    const name = str(b.name, 100);
    if (!name) throw new HttpError(400, "กรุณากรอกชื่อ");
    await pool.query("UPDATE users SET display_name = ?, display_name_tr = ? WHERE id = ?", [name, str(b.nameTr, 100), req.user.id]);
  }
  // ถ้าส่งบริการมา: ประเภทงานที่รับและราคาเริ่มต้นคำนวณจากบริการ
  const services = cleanServices(b.services);
  const physical = services ? services.some((x) => x.artType !== "digital") : bool(b.physical);
  const digital = services ? services.some((x) => x.artType === "digital") : bool(b.digital);
  if (!physical && !digital) throw new HttpError(400, "เลือกอย่างน้อย 1 ประเภทงาน");
  const { prep, tmin, tmax, fee, ret } = cleanShip(ship);
  const min = services ? Math.min(...services.map((x) => x.price)) : toNumber(b.min);
  const s = (k) => str(social[k], k === "website" ? 200 : 120) || null;
  await pool.query(
    `UPDATE artist_profiles SET bio = ?, bio_tr = ?, city = ?, city_tr = ?, commission_open = ?, commission_min = ?, offers_physical = ?, offers_digital = ?,
       prep_days = ?, transit_min = ?, transit_max = ?, ship_fee = ?, return_days = ?,
       social_instagram = ?, social_x = ?, social_facebook = ?, social_tiktok = ?, social_website = ?
     WHERE user_id = ?`,
    [str(b.bio, 2000), str(b.bioTr, 2000) || null, str(b.city, 100) || null, str(b.cityTr, 100) || null, bool(b.open), min === null || min < 0 ? 0 : min, physical, digital,
      prep, tmin, tmax, fee, ret, s("instagram"), s("x"), s("facebook"), s("tiktok"), s("website"), req.user.id],
  );
  // เงื่อนไข: ถ้าข้อความเดิม คงคำแปลไว้ · ถ้าแก้ข้อความ คำแปลเก่าไม่ตรงแล้ว → ล้าง
  if (b.guidelines !== undefined) await saveGuidelines(req.user.id, b.guidelines);
  if (services) await replaceServices(req.user.id, services);
  const tagIds = parseIdList(b.tags);
  await pool.query("DELETE FROM artist_profile_tags WHERE artist_id = ?", [req.user.id]);
  if (tagIds.length) await pool.query("INSERT INTO artist_profile_tags (artist_id, tag_id) SELECT ?, id FROM tags WHERE id IN (?)", [req.user.id, tagIds]);
  res.json({ ok: true });
}));

module.exports = router;
