// คำอธิบายผลงานแบบจัดรูปแบบได้ (ตัวหนา สี ฟอนต์ ฯลฯ)
// เก็บเป็น HTML แต่ "กรอง" ทุกครั้ง ทั้งตอนบันทึกและตอนส่งให้หน้าเว็บ — เหลือเฉพาะแท็ก/สไตล์ที่อนุญาต
// ป้องกันการแอบใส่สคริปต์ (XSS) ที่จะไปทำงานในเครื่องลูกค้า
const sanitizeHtml = require("sanitize-html");

const MAX_TEXT = 3000;   // ความยาวตัวอักษร (ไม่นับแท็ก)
const MAX_HTML = 30000;  // ความยาว HTML ทั้งหมด

const OPTIONS = {
  allowedTags: ["p", "div", "br", "b", "strong", "i", "em", "u", "s", "strike", "ul", "ol", "li", "a", "span"],
  allowedAttributes: { a: ["href"], span: ["style"], p: ["style"], div: ["style"], li: ["style"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*[\d.]+\s*)?\)$/i],
      "font-family": [/^[\w\s"',\-]{1,100}$/],             // ชื่อฟอนต์เท่านั้น
      "font-size": [/^(x-small|small|medium|large|x-large|xx-large)$/],
      "text-align": [/^(left|center|right)$/],
      // เบราว์เซอร์บางตัวเขียนตัวหนา/เอียง/ขีดเส้นใต้เป็นสไตล์แทนแท็ก
      "font-weight": [/^(bold|bolder|normal|[1-9]00)$/],
      "font-style": [/^(italic|normal)$/],
      "text-decoration": [/^(underline|line-through|none)(\s+(underline|line-through))*$/],
      "text-decoration-line": [/^(underline|line-through|none)(\s+(underline|line-through))*$/],
    },
  },
  transformTags: {
    a: (tagName, attribs) => ({ tagName: "a", attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" } }),
    strike: "s",
  },
  allowedAttributesAfterTransform: undefined,
};
// ให้ target/rel ที่เพิ่มเองผ่านด้วย
OPTIONS.allowedAttributes.a = ["href", "target", "rel"];

const escapeText = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const looksHtml = (s) => /<\/?[a-z][\s\S]*>/i.test(s);

// รับข้อความ (เดิมเป็นข้อความธรรมดา หรือใหม่เป็น HTML) → คืน HTML ที่ปลอดภัยเสมอ
function richHtml(raw) {
  const s = String(raw ?? "");
  if (!s.trim()) return "";
  if (!looksHtml(s)) return escapeText(s).replace(/\r?\n/g, "<br>"); // คำอธิบายเก่าแบบข้อความธรรมดา: คงการขึ้นบรรทัดใหม่
  return sanitizeHtml(s, OPTIONS).trim();
}
const plainText = (html) => sanitizeHtml(String(html ?? ""), { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;/g, " ").trim();

module.exports = { richHtml, plainText, MAX_TEXT, MAX_HTML };
