// แท็ก: ศิลปินเพิ่มหัวข้อย่อยใต้หัวข้อหลักได้ (เช่น สัตว์ → กระต่าย) — ใช้ได้ทั้งเว็บทันที
const router = require("express").Router();
const pool = require("../config/db");
const { asyncHandler, HttpError, str, toInt } = require("../utils/helpers");
const { requireAuth, requireRole } = require("../middleware/auth");
const { notifyAdmins } = require("../utils/notify");

const shape = (x) => ({ id: x.id, cat: x.category, parent: x.parent_id, slug: x.slug, en: x.name, th: x.name_th, status: x.status, by: x.created_by });
const MAX_PER_ARTIST = 50; // กันสแปม: ศิลปิน 1 คนเพิ่มหัวข้อย่อยได้ไม่เกิน 50 รายการ

// POST /api/tags/subjects { parentId, name }
router.post("/subjects", requireAuth, requireRole("artist"), asyncHandler(async (req, res) => {
  const name = str(req.body.name, 40).replace(/\s+/g, " ");
  if (!name) throw new HttpError(400, "กรุณาตั้งชื่อหัวข้อย่อย");
  const [[parent]] = await pool.query("SELECT id FROM tags WHERE id = ? AND category = 'subject' AND parent_id IS NULL", [toInt(req.body.parentId)]);
  if (!parent) throw new HttpError(400, "หัวข้อหลักไม่ถูกต้อง");
  // ชื่อซ้ำในหัวข้อหลักเดียวกัน (ไทยหรืออังกฤษ ไม่สนตัวพิมพ์) → ใช้อันเดิม
  const [[dup]] = await pool.query("SELECT * FROM tags WHERE parent_id = ? AND (LOWER(name) = LOWER(?) OR LOWER(name_th) = LOWER(?))", [parent.id, name, name]);
  if (dup) return res.json({ created: false, tag: shape(dup) });
  const [[mine]] = await pool.query("SELECT COUNT(*) n FROM tags WHERE created_by = ?", [req.user.id]);
  if (mine.n >= MAX_PER_ARTIST) throw new HttpError(429, `เพิ่มหัวข้อย่อยได้สูงสุด ${MAX_PER_ARTIST} รายการ`);
  const slug = `sub-${parent.id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  // ใช้กับผลงานได้ทันที (ทุกคนเห็นบนผลงานและค้นเจอ) · "รออนุมัติ" = ยังไม่เป็นปุ่มตัวกรองในหน้าสำรวจ
  const [r] = await pool.query("INSERT INTO tags (category, parent_id, name, name_th, slug, created_by, status, created_at) VALUES ('subject', ?, ?, ?, ?, ?, 'pending', NOW())", [parent.id, name, name, slug, req.user.id]);
  await notifyAdmins({ actor: req.user.id, icon: "🏷️", key: "n_sub_new", vars: { n: req.user.display_name, t: name }, link: "#/admin/subjects" });
  res.status(201).json({ created: true, tag: { id: r.insertId, cat: "subject", parent: parent.id, slug, en: name, th: name, status: "pending", by: req.user.id } });
}));

module.exports = router;
