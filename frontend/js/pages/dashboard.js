// =====================================================================
// pages/dashboard.js — แดชบอร์ดศิลปิน และฟอร์มลงผลงาน (หลายรูป)
// =====================================================================
let svcEditing = false, shipEditing = false; // แดชบอร์ด: กำลังแก้บริการ / การจัดส่งอยู่ไหม
// การ์ด "บริการรับวาด" บนหน้าคำขอจ้างวาด (ดู + แก้)
const svcPanel = (p) => svcEditing ? `<form class="card dash-panel" data-form="services">
    <div class="row between"><h3 style="margin:0">${t("svcTitle")}</h3></div>
    <label class="check" style="margin:.8rem 0 .3rem"><input type="checkbox" name="open" ${p.open ? "checked" : ""}> ${t("openForCom")}</label>
    <p class="hint" style="margin:0 0 .9rem">${t("svcEditHint")}</p>
    <div id="svc-edit"></div><button type="button" class="btn line s" id="svc-add">＋ ${t("addService")}</button>
    <div class="field" style="margin:1.1rem 0"><label class="f" for="sg">${t("guidelinesL")} <span class="muted" style="text-transform:none">${t("optional")}</span></label>
      <textarea id="sg" name="guidelines" maxlength="2000" placeholder="${t("guidelinesPh")}">${esc(p.guidelines0 ?? p.guidelines ?? "")}</textarea><div class="hint">${t("guidelinesHint")}</div></div>
    <div class="row"><button class="btn">${t("saveChanges")}</button><button type="button" class="btn line" data-act="svc-cancel">${t("cancel")}</button></div></form>`
  : `<section class="card dash-panel"><div class="row between"><h3 style="margin:0">${t("svcTitle")}</h3>
      <div class="row" style="gap:.4rem"><span class="pill ${p.open ? "ok" : ""}">${p.open ? "✓ " + t("acceptingCom") : t("notAcceptingCom")}</span><button class="btn line s" data-act="svc-edit">✎ ${t("edit")}</button></div></div>
    ${(p.services || []).length ? `<div class="svc-list" style="margin-top:.9rem">${p.services.map((x) => svcCard(x)).join("")}</div>` : `<p class="sm muted">${t("needService")}</p>`}
    ${p.guidelines ? `<div class="svc-guide" style="margin:1rem 0 0"><b>📋 ${t("guidelinesL")}</b><p>${esc(p.guidelines)}</p></div>` : ""}</section>`;
// การ์ด "การจัดส่ง" บนหน้าคำสั่งซื้อ (ดู + แก้)
const shipPanel = (sh) => shipEditing ? `<form class="card dash-panel" data-form="shipping" novalidate>
    <h3 style="margin:0 0 .3rem">${t("shipSettings")}</h3><p class="hint" style="margin:0 0 .9rem">${t("shipSettingsHint")}</p>
    <div class="two">
      <div class="field"><label class="f" for="dsp">${t("prepL")}</label><input type="number" id="dsp" name="sh_prep" min="1" max="60" required value="${sh.prep}"></div>
      <div class="field"><label class="f" for="dsf">${t("shipFeeL")}</label><input type="number" id="dsf" name="sh_fee" min="0" required value="${sh.fee}"><div class="hint">${t("shipFeeHint")}</div></div>
      <div class="field"><label class="f" for="dst1">${t("transitMin")}</label><input type="number" id="dst1" name="sh_min" min="1" max="30" required value="${sh.min}"></div>
      <div class="field"><label class="f" for="dst2">${t("transitMax")}</label><input type="number" id="dst2" name="sh_max" min="1" max="30" required value="${sh.max}"></div>
      <div class="field"><label class="f" for="dsr">${t("returnDaysL")}</label><input type="number" id="dsr" name="sh_ret" min="0" max="60" required value="${sh.returns}"><div class="hint">${t("returnsZeroHint")}</div></div></div>
    <div class="row"><button class="btn">${t("saveChanges")}</button><button type="button" class="btn line" data-act="ship-cancel">${t("cancel")}</button></div></form>`
  : `<section class="card dash-panel"><div class="row between"><h3 style="margin:0">${t("shipSettings")}</h3><button class="btn line s" data-act="ship-edit">✎ ${t("edit")}</button></div>
    <div class="ship-sum">
      <div><span class="xs muted">${t("prepTime")}</span><b>${t("prepDays", { n: sh.prep })}</b></div>
      <div><span class="xs muted">${t("transitL")}</span><b>${t("transit", { a: sh.min, b: sh.max })}</b></div>
      <div><span class="xs muted">${t("costToShip")}</span><b>${sh.fee ? baht(sh.fee) : t("freeShip")}</b></div>
      <div><span class="xs muted">${t("returnsL")}</span><b>${sh.returns ? t("returnsPhys", { n: sh.returns }) : t("noReturns")}</b></div></div></section>`;
pages.dashboard = (tab = "artworks") => {
  const u = meU();
  if (!u) return needLogin();
  if (u.role !== "artist") return onlyFor(t("artist"));
  if (tab === "settings") return redirect("#/account"); // ตั้งค่าโปรไฟล์ย้ายไปรวมกับ "บัญชีของฉัน"
  const mine = db.artworks.filter((a) => a.artist === u.id).sort((a, b) => b.created - a.created);
  const orders = db.orders.filter((o) => o.artist === u.id).sort((a, b) => b.at - a.at);
  const coms = db.commissions.filter((c) => c.artist === u.id);
  const paidOut = orders.filter((o) => payoutState(o) === "released").reduce((s, o) => s + payoutOf(o).toArtist, 0);
  const pending = orders.filter((o) => payoutState(o) !== "released").reduce((s, o) => s + payoutOf(o).toArtist, 0);
  const p = db.profiles[u.id];
  const ST = { published: "ok", draft: "", unpublished: "" };
  let body = "";
  if (tab === "artworks") body = mine.length ? `<div class="card tw"><table><thead><tr><th></th><th>${t("artworkH")}</th><th>${t("format")}</th><th>${t("price")}</th><th>${t("status")}</th><th></th></tr></thead><tbody>
    ${mine.map((a) => `<tr><td><img class="thumb" src="${a.img}" alt=""></td><td><a href="#/artwork/${a.id}">${esc(a.title)}</a><div class="xs muted">${a.purpose === "for_sale" ? (a.avail === "reserved" ? t("reservedAll") : t(a.avail) + (a.format === "physical" ? ` · ${t("stockLeft", { n: a.stock })}` : "")) : t("portfolio")}</div></td><td class="sm">${t(a.format)}</td>
      <td>${a.purpose === "for_sale" ? baht(a.price) : "-"}</td><td><span class="pill ${ST[a.status]}">${t(a.status)}</span>${a.hidden ? ` <span class="pill bad">${t("adminHidden")}</span>` : ""}</td>
      <td><div class="row" style="flex-wrap:nowrap;gap:.2rem"><a class="btn line s" href="#/artwork-form/${a.id}">${t("edit")}</a>${a.purpose === "for_sale" && ["available", "paused"].includes(a.avail) && !a.hidden ? `<button class="btn line s" data-act="pause-art" data-id="${a.id}" data-v="${a.avail === "paused" ? "available" : "paused"}">${t(a.avail === "paused" ? "resumeSales" : "pauseSales")}</button>` : ""}<button class="btn ghost s${a.hidden || a.orders ? " dim" : ""}" data-act="del-art" data-id="${a.id}" data-orders="${a.orders || 0}" data-hidden="${a.hidden ? 1 : 0}">${t("delete")}</button></div></td></tr>`).join("")}</tbody></table></div>`
    : `<div class="empty">${t("noWorks")}<br><br><a class="btn" href="#/artwork-form/new">${t("firstArtwork")}</a></div>`;
  if (tab === "orders") body = shipPanel(shipOf(u.id)) + orders.map((o) => { const sub = o.items.reduce((x, i) => x + i.price, 0);
    return `<div class="card"><div class="row between"><div><b>${t("order")} #${o.id}</b> <span class="xs muted">· ${t("buyer")} ${esc(user(o.buyer).name)} · ${when(o.at)}</span></div><span class="pill ${ORDER_CLS[o.status]}">${t("o_" + o.status)}</span></div>
      ${o.items.map((i) => { const a = artwork(i.art); return `<div class="li" style="align-items:center"><img class="thumb" src="${a.img}" alt=""><div style="flex:1">${esc(a.title)}<div class="xs muted">${t(i.format)} · ${i.label ? esc(i.label) : optLabel(a, i.opt)}${i.qty > 1 ? ` × ${i.qty}` : ""}</div>${i.note ? `<div class="xs muted">${t("noteFromBuyer")}: “${esc(i.note)}”</div>` : ""}</div><span>${baht(i.price)}</span></div>`; }).join("")}
      ${(() => { const m = payoutOf(o), ps = payoutState(o); return `<div class="payline">
        <span>${t("payBreak", { i: baht(m.items), f: baht(m.fee), r: Math.round(o.rate * 100), s: baht(m.shipping) })} = <b>${baht(m.toArtist)}</b></span>
        <span class="pill ${ps === "released" ? "ok" : ps === "ready" ? "wine" : "warn"}">${t("ps_" + ps)}</span>
        ${ps === "released" ? `<span class="xs muted">${t("paidOutOn", { d: fmtDate(o.payoutAt) })}${o.payoutRef ? ` · ${t("transferRef")}: ${esc(o.payoutRef)}` : ""}</span>` : `<span class="xs muted">${t(ps === "ready" ? "psReadyNote" : "psHeldNote")}</span>`}</div>`; })()}
      ${o.address ? `<p class="sm muted" style="margin:0 0 .6rem">${t("shipTo")}: ${esc(o.address.name)} · ${esc(o.address.phone)}<br>${esc(o.address.addr)}</p>` : ""}
      ${o.status === "paid" && o.address ? `<form data-form="ship" data-id="${o.id}" class="row" style="flex-wrap:nowrap"><input type="text" name="tracking" placeholder="${t("tracking")}" style="max-width:240px" aria-label="${t("tracking")}"><button class="btn s">${t("markShipped")}</button></form>` : ""}
      ${o.tracking ? `<p class="sm" style="margin:0">${t("tracking")} <b>${esc(o.tracking)}</b></p>` : ""}</div>`; }).join("") || `<div class="empty">${t("noOrders")}</div>`;
  if (tab === "commissions") body = svcPanel(p) + `<div class="card" style="padding-block:.3rem">${coms.sort((a, b) => b.updated - a.updated).map((c) => comRow(c, true)).join("") || `<div class="empty" style="border:0">${t("noCommissions")}</div>`}</div>`;
  return `<div class="wrap page"><div class="row between"><div><span class="eyebrow">${t("studio")}</span>${head("", t("dashTitle"))}</div><div class="row"><a class="btn line" href="#/artist/${u.id}">${t("myPublicProfile")}</a><a class="btn" href="#/artwork-form/new">${t("uploadArt")}</a></div></div>
    <div class="stats"><a class="stat" href="#/dashboard/artworks"><b>${mine.filter(visible).length}</b><span class="sm muted">${t("statPublished")}</span></a>
      <a class="stat" href="#/dashboard/commissions"><b>${coms.filter((c) => ["pending", "accepted", "delivered"].includes(c.status)).length}</b><span class="sm muted">${t("statActive")}</span></a>
      <a class="stat" href="#/dashboard/orders"><b>${orders.filter((o) => o.status === "paid" && o.address).length}</b><span class="sm muted">${t("statToShip")}</span></a>
      <a class="stat" href="#/dashboard/orders"><b>${baht(paidOut)}</b><span class="sm muted">${t("statPaidOut")}</span></a>
      <a class="stat" href="#/dashboard/orders"><b>${baht(pending)}</b><span class="sm muted">${t("statHeld")}</span></a></div>
    <div class="tabs">${[["artworks", "tabArtworks"], ["orders", "tabOrders"], ["commissions", "tabCommissions"], ["settings", "tabSettings"]].map(([k, l]) => `<button data-go="${k === "settings" ? "#/account" : "#/dashboard/" + k}" class="${tab === k ? "on" : ""}">${t(l)}</button>`).join("")}</div>${body}</div>`;
};

pages["artwork-form"] = (id) => {
  const u = meU();
  if (!u) return needLogin();
  if (u.role !== "artist") return onlyFor(t("artist"));
  const a = id && id !== "new" ? artwork(+id) : null;
  if (a && a.artist !== u.id) return `<div class="narrow page"><div class="empty">${t("onlyYours")}</div></div>`;
  const fkey = a ? String(a.id) : "new";
  if (formImgsFor !== fkey) { formImgsFor = fkey; formImgs = a ? [...(a.imgs || [a.img])] : []; formOpts = a?.options ? JSON.parse(JSON.stringify(a.options)) : (a?.format === "physical" ? [frameTemplate()] : []); }
  const opt = (v, cur, label) => `<option value="${v}" ${cur === v ? "selected" : ""}>${label}</option>`;
  return `<div class="narrow page" style="max-width:860px">${head("", t(a ? "editArtwork" : "newArtwork"))}
    <form class="card" data-form="artwork" data-id="${a?.id || ""}" style="margin-top:1.5rem">
      <div class="two" style="align-items:start;gap:1.5rem">
        <div class="field"><label class="f">${t("imgsLabel")}</label>
          <div id="wimgs" class="imgs-grid"></div>
          <div class="row" style="margin-top:.7rem"><label class="btn line s" for="wi" style="cursor:pointer">${t("addImages")}</label></div>
          <input type="file" id="wi" accept="image/*" multiple class="hide">
          <div class="hint" id="wimg-hint"></div></div>
        <div><div class="field"><label class="f" for="wt">${t("title")}</label><input type="text" id="wt" name="ttl" required value="${esc(a?.title0 || "")}"></div>
          <div class="field"><label class="f" for="wf">${t("format")}</label><select id="wf" name="fmt">${opt("physical", a?.format, t("physical"))}${opt("digital", a?.format || "digital", t("digital"))}</select><div class="hint">${t("formatHint")}</div></div>
          <div class="field"><label class="f" for="wp">${t("purpose")}</label><select id="wp" name="purpose">${opt("for_sale", a?.purpose, t("forSale"))}${opt("portfolio", a?.purpose, t("portfolio"))}</select>
            <div class="hint ${a?.purpose === "portfolio" ? "" : "hide"}" id="pf-hint">${t("saleFieldsHint")}</div></div>
          <div id="sale-fields" class="${a?.purpose === "portfolio" ? "hide" : ""}">
            <div class="field"><label class="f" for="wr">${t("price")}</label><input type="number" id="wr" name="price" min="0" ${a?.purpose === "portfolio" ? "" : "required"} value="${a?.price ?? ""}"></div>
            <div class="field ${(a?.format || "digital") === "physical" ? "" : "hide"}" id="stock-field"><label class="f" for="wq">${t("stockLabel")}</label><input type="number" id="wq" name="stock" min="0" max="999" step="1" value="${a?.stock ?? 1}"><div class="hint">${t("stockHint")}</div></div>
            <div class="field"><label class="f" for="wa">${t("availability")}</label><select id="wa" name="avail">${["available", "reserved", "paused", "sold"].map((k) => opt(k, a?.avail, t(k))).join("")}</select><div class="hint ${a?.avail === "reserved" ? "" : "hide"}" id="wa-hint">${t("reservedAllHint")}</div></div>
          </div></div>
      </div>
      <div class="field"><label class="f" id="wd-l">${t("description")}</label>${rteEditor("wd", a?.desc0 || "", t("descArtPh"), t("description"))}</div>
      <div class="field ${a?.purpose === "portfolio" ? "hide" : ""}" id="opts-field"><label class="f">${t("buyerOpts")}</label><div class="hint" style="margin:0 0 .6rem">${t("optsHint")}</div><div id="wopts"></div><div id="wopts-preview"></div></div>
      <div class="field"><label class="f">${t("artType")}</label><div class="chips">${chips(tagsOf("art_type"), "tag", a?.tags || [])}</div><div class="hint">${t("artTypeFormHint")}</div></div>
      <div class="field"><label class="f">${t("styleTags")}</label><div class="chips">${chips(tagsOf("style"), "tag", a?.tags || [])}</div></div>
      <div class="field"><label class="f">${t("mediumTech")}</label><div class="chips">${chips(tagsOf("medium"), "tag", a?.tags || [])}</div></div>
      <div class="field"><label class="f">${t("subject")}</label>${subjectPicker("tag", a?.tags || [], { allowAdd: true })}</div>
      <div class="field"><label class="f" for="ws">${t("visibility")}</label><select id="ws" name="status">${["published", "draft", "unpublished"].map((k) => opt(k, a?.status, t(k))).join("")}</select></div>
      <div class="row"><button class="btn">${t(a ? "saveChanges" : "publish")}</button><a class="btn line" href="#/dashboard">${t("cancel")}</a></div>
    </form></div>`;
};
// ย่อรูปที่ยาวเกิน 1600px เพื่อไม่ให้หน่วยความจำของหน้าสาธิตบวม
const fitImage = (file) => new Promise((ok) => {
  if (!file || !file.size || !file.type.startsWith("image/")) return ok(null);
  const rd = new FileReader();
  rd.onerror = () => ok(null);
  rd.onload = () => {
    if (file.type === "image/svg+xml" || file.type === "image/gif") return ok(rd.result);
    const img = new Image();
    img.onerror = () => ok(rd.result);
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      if (k === 1) return ok(rd.result);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.9));
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(file);
});
function drawFormImgs() {
  const box = $("#wimgs"); if (!box) return;
  const n = formImgs.length;
  box.innerHTML = formImgs.map((src, i) => `<div class="it"><img src="${src}" alt="${t("imgN", { n: i + 1 })}">${i === 0 ? `<span class="cv">${t("coverBadge")}</span>` : ""}
    <div class="tb"><span><button type="button" data-i="${i}" data-m="left" aria-label="${t("moveLeft")}" ${i === 0 ? "disabled" : ""}>◀</button><button type="button" data-i="${i}" data-m="right" aria-label="${t("moveRight")}" ${i === n - 1 ? "disabled" : ""}>▶</button></span><button type="button" data-i="${i}" data-m="del" aria-label="${t("removeImg")}">✕</button></div></div>`).join("")
    || `<div class="empty" style="grid-column:1/-1;padding:1.4rem .5rem">${icon("image").replace("<svg", '<svg width="28" height="28"')}<div class="sm" style="margin-top:.4rem">${t("noImgsYet")}</div></div>`;
  const h = $("#wimg-hint"); if (h) h.textContent = t("nImages", { n }) + " · " + t("imgsHint");
}
// ตัวเลือกกรอบรูปพื้นฐาน (ชุดเดียวกับที่ผู้ซื้อเห็นเมื่อศิลปินยังไม่ได้สร้างตัวเลือกเอง)
function frameTemplate() {
  const strip = (k) => t(k, { p: "" }).replace(/\s*\(\+\)$/, "");
  return { name: t("opt_frame"), choices: [{ label: t("frame_none"), add: 0 }, { label: strip("frame_oak"), add: FRAME_FEE }, { label: strip("frame_black"), add: FRAME_FEE }] };
}
// ยังเป็นกรอบรูปพื้นฐานไม่ได้แก้ → บันทึกเป็น "ไม่มีตัวเลือกเอง" (ข้อความแปลตามภาษา และตะกร้าเดิมของลูกค้ายังใช้ได้)
// หัวข้อกรอบรูป (ชื่อมีคำว่า กรอบ / frame) — ใช้กับชิ้นงานจริงเท่านั้น
const isFrameGroup = (g) => /กรอบ|frame/i.test(g?.name || "");
const isFrameDefault = (opts) => opts.length === 1 && JSON.stringify(opts[0]) === JSON.stringify(frameTemplate());
// ตัวเลือกที่ศิลปินสร้างเอง: หัวข้อ (เช่น ขนาด) + ตัวเลือกย่อย (เช่น A4, A3 +300)
function drawFormOpts() {
  const box = $("#wopts"); if (!box) return;
  box.innerHTML = formOpts.map((g, gi) => `<div class="card" style="padding:.8rem;margin-bottom:.6rem;background:var(--bg)">
      <div class="row" style="flex-wrap:nowrap;gap:.5rem"><input type="text" data-o="name" data-g="${gi}" value="${esc(g.name)}" maxlength="40" placeholder="${t("optGroupPh")}" aria-label="${t("optGroupPh")}" style="flex:1;font-weight:600">
        <button type="button" class="btn ghost s" data-o="del-g" data-g="${gi}">✕ ${t("removeOptGroup")}</button></div>
      ${g.choices.map((c, ci) => `<div class="row" style="flex-wrap:nowrap;gap:.5rem;margin-top:.5rem">
        <input type="text" data-o="label" data-g="${gi}" data-c="${ci}" value="${esc(c.label)}" maxlength="60" placeholder="${t("optChoicePh")}" aria-label="${t("optChoicePh")}" style="flex:2;min-width:0">
        <input type="number" data-o="add" data-g="${gi}" data-c="${ci}" value="${c.add || ""}" min="0" step="1" placeholder="${t("optAddPh")}" aria-label="${t("optAddPh")}" style="flex:1;min-width:0;max-width:140px">
        <button type="button" class="btn ghost s" data-o="del-c" data-g="${gi}" data-c="${ci}" aria-label="${t("removeOptChoice")}">✕</button></div>`).join("")}
      ${g.choices.length < MAX_OPT_CHOICES ? `<button type="button" class="btn line s" data-o="add-c" data-g="${gi}" style="margin-top:.6rem">+ ${t("addOptChoice")}</button>` : ""}
    </div>`).join("")
    + (formOpts.length < MAX_OPT_GROUPS ? `<div class="row" style="gap:.5rem"><button type="button" class="btn line s" data-o="add-g">+ ${t("addOptGroup")}</button>${$("#wf")?.value === "digital" ? "" : `<button type="button" class="btn ghost s" data-o="tpl-frame">+ ${t("frameTemplate")}</button>`}</div>` : "");
  drawOptsPreview();
}
// ตัวอย่างที่ผู้ซื้อจะเห็นในหน้าผลงาน (หน้าตาเหมือนช่องเลือกกรอบรูปของผลงานทั่วไป)
function drawOptsPreview() {
  const box = $("#wopts-preview"); if (!box) return;
  const groups = formOpts.map((g) => ({ name: g.name.trim(), choices: g.choices.filter((c) => c.label.trim()) })).filter((g) => g.name && g.choices.length);
  box.innerHTML = groups.length ? `<div class="card" style="max-width:360px;margin-top:.8rem"><div class="eyebrow nm" style="margin-bottom:.6rem">${t("buyerSees")}</div>
    ${groups.map((g) => `<div class="field"><label class="f">${esc(g.name)}</label><select><option>${t("selectOption")}</option>${g.choices.map((c) => `<option>${esc(c.label.trim())}${c.add ? ` (+${baht(c.add)})` : ""}</option>`).join("")}</select></div>`).join("")}</div>` : "";
}
// ---------- ช่องคำอธิบายแบบจัดรูปแบบได้ (ขยายตามความยาว ไม่มีแถบเลื่อน) ----------
// เซิร์ฟเวอร์กรอง HTML อีกชั้นทุกครั้ง — ที่นี่แค่ช่วยจัดรูปแบบ
const RTE_MAX = 3000;
const RTE_FONTS = [["inherit", "fontDefault"], ["Georgia, serif", "fontSerif"], ["'Courier New', monospace", "fontMono"], ["'Comic Sans MS', 'Comic Neue', cursive", "fontHand"]];
const RTE_SIZES = [["2", "sizeSmall"], ["3", "sizeNormal"], ["4", "sizeLarge"], ["5", "sizeXL"]];
const RTE_COLORS = ["#2b2522", "#74171c", "#ad2a22", "#c47f00", "#2d7a4f", "#2a5d8f", "#6b4e9b", "#6f675e"];
const rteEditor = (id, html, placeholder, label) => `<div class="rte">
  <div class="rte-bar" role="toolbar" aria-label="${t("fmtToolbar")}">
    ${[["bold", "B", "fmtBold"], ["italic", "I", "fmtItalic"], ["underline", "U", "fmtUnderline"], ["strikeThrough", "S", "fmtStrike"]].map(([c, l, k]) => `<button type="button" class="rte-${c}" data-cmd="${c}" title="${t(k)}" aria-label="${t(k)}" aria-pressed="false">${l}</button>`).join("")}
    <span class="rte-sep" aria-hidden="true"></span>
    <button type="button" data-cmd="insertUnorderedList" title="${t("fmtBullets")}" aria-label="${t("fmtBullets")}" aria-pressed="false">•≡</button>
    <button type="button" data-cmd="insertOrderedList" title="${t("fmtNumbers")}" aria-label="${t("fmtNumbers")}" aria-pressed="false">1.≡</button>
    <span class="rte-sep" aria-hidden="true"></span>
    <select data-rte="font" aria-label="${t("fmtFont")}"><option value="-" selected hidden>${t("fmtFont")}</option>${RTE_FONTS.map(([v, k]) => `<option value="${esc(v)}" style="font-family:${esc(v)}">${t(k)}</option>`).join("")}</select>
    <select data-rte="size" aria-label="${t("fmtSize")}"><option value="-" selected hidden>${t("fmtSize")}</option>${RTE_SIZES.map(([v, k]) => `<option value="${v}">${t(k)}</option>`).join("")}</select>
    <span class="rte-colors" role="group" aria-label="${t("fmtColor")}">${RTE_COLORS.map((c) => `<button type="button" data-color="${c}" style="background:${c}" title="${t("fmtColor")} ${c}" aria-label="${t("fmtColor")} ${c}"></button>`).join("")}<label class="rte-custom" title="${t("fmtMoreColors")}"><input type="color" data-rte="color" value="#74171c" aria-label="${t("fmtMoreColors")}"></label></span>
    <span class="rte-sep" aria-hidden="true"></span>
    <button type="button" data-cmd="link" title="${t("fmtLink")}" aria-label="${t("fmtLink")}">🔗</button>
    <button type="button" data-cmd="removeFormat" title="${t("fmtClear")}" aria-label="${t("fmtClear")}">⌫</button>
  </div>
  <div class="rte-body" id="${id}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${esc(label)}" data-placeholder="${esc(placeholder)}">${html}</div>
  <div class="rte-foot"><span class="xs muted" id="${id}-count" aria-live="polite"></span></div>
</div>`;
function initRte(id) {
  const body = $("#" + id); if (!body) return;
  const root = body.closest(".rte"), count = $("#" + id + "-count");
  let saved = null;
  const inBody = () => { const s = getSelection(); return s.rangeCount && body.contains(s.anchorNode); };
  const save = () => { if (inBody()) saved = getSelection().getRangeAt(0).cloneRange(); };
  const restore = () => { body.focus(); if (saved) { const s = getSelection(); s.removeAllRanges(); s.addRange(saved); } };
  const STATE = ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList", "insertOrderedList"];
  const sync = () => {
    const n = body.innerText.replace(/\s+$/, "").length;
    body.classList.toggle("is-empty", !body.innerText.trim() && !body.querySelector("li"));
    count.textContent = t("charCount", { n, m: RTE_MAX }); count.classList.toggle("bad", n > RTE_MAX);
    root.querySelectorAll("[data-cmd]").forEach((b) => { if (!STATE.includes(b.dataset.cmd)) return; let on = false; try { on = inBody() && document.queryCommandState(b.dataset.cmd); } catch { /* */ } b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  };
  // สี/ฟอนต์/ขนาด → <span style> · ตัวหนา/เอียง/ขีดเส้นใต้ → <b>/<i>/<u> (ตรงกับที่เซิร์ฟเวอร์อนุญาต)
  const exec = (cmd, val = null) => { restore(); document.execCommand("styleWithCSS", false, ["foreColor", "fontName", "fontSize"].includes(cmd)); document.execCommand(cmd, false, val); save(); sync(); };
  const bar = root.querySelector(".rte-bar");
  bar.addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); }); // ไม่ให้ข้อความที่เลือกหลุด
  bar.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.color) return exec("foreColor", b.dataset.color);
    if (b.dataset.cmd === "link") {
      const keep = saved;
      const url = await ask({ title: t("fmtLinkTitle"), input: t("fmtLinkUrl"), ok: t("addBtn") });
      if (!url) return;
      saved = keep;
      let u = url.trim(); if (!/^(https?:|mailto:)/i.test(u)) u = "https://" + u;
      return exec("createLink", u);
    }
    exec(b.dataset.cmd);
  });
  bar.querySelector("[data-rte=font]").addEventListener("change", (e) => { exec("fontName", e.target.value); e.target.value = "-"; });
  bar.querySelector("[data-rte=size]").addEventListener("change", (e) => { exec("fontSize", e.target.value); e.target.value = "-"; });
  bar.querySelector("[data-rte=color]").addEventListener("input", (e) => exec("foreColor", e.target.value));
  body.addEventListener("input", sync);
  body.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }); // วางเป็นข้อความธรรมดา
  document.addEventListener("selectionchange", () => { if (inBody()) { save(); sync(); } });
  sync();
}
pages["artwork-form"].after = () => {
  initRte("wd");
  const wp = $("#wp"), wf = $("#wf");
  wf && wf.addEventListener("change", () => {
    $("#stock-field").classList.toggle("hide", wf.value !== "physical");
    // สลับประเภท: ใส่/เอาออกกรอบรูปพื้นฐานให้อัตโนมัติ (เฉพาะตอนที่ยังไม่ได้แก้)
    if (wf.value === "physical" && !formOpts.length) formOpts = [frameTemplate()];
    else if (wf.value === "digital") formOpts = formOpts.filter((g) => !isFrameGroup(g)); // ไฟล์ดิจิทัลไม่มีกรอบรูป
    drawFormOpts();
  });
  const wa = $("#wa"); wa && wa.addEventListener("change", () => $("#wa-hint").classList.toggle("hide", wa.value !== "reserved"));
  wp && wp.addEventListener("change", () => {
    const pf = wp.value === "portfolio";
    $("#sale-fields").classList.toggle("hide", pf); $("#opts-field").classList.toggle("hide", pf); $("#pf-hint").classList.toggle("hide", !pf); $("#wr").required = !pf;
  });
  const ob = $("#wopts");
  if (ob) {
    drawFormOpts();
    // พิมพ์: เก็บค่าไว้ใน formOpts โดยไม่วาดใหม่ (เคอร์เซอร์ไม่หลุด)
    ob.addEventListener("input", (e) => {
      const el = e.target, g = formOpts[+el.dataset.g]; if (!g) return;
      if (el.dataset.o === "name") g.name = el.value;
      else if (el.dataset.o === "label") g.choices[+el.dataset.c].label = el.value;
      else if (el.dataset.o === "add") g.choices[+el.dataset.c].add = Math.max(0, Math.round(+el.value || 0));
      drawOptsPreview();
    });
    ob.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-o]"); if (!b) return;
      const gi = +b.dataset.g, o = b.dataset.o;
      if (o === "add-g" && formOpts.length < MAX_OPT_GROUPS) formOpts.push({ name: "", choices: [{ label: "", add: 0 }] });
      else if (o === "tpl-frame" && formOpts.length < MAX_OPT_GROUPS) formOpts.push(frameTemplate());
      else if (o === "del-g") formOpts.splice(gi, 1);
      else if (o === "add-c" && formOpts[gi].choices.length < MAX_OPT_CHOICES) formOpts[gi].choices.push({ label: "", add: 0 });
      else if (o === "del-c") { formOpts[gi].choices.splice(+b.dataset.c, 1); if (!formOpts[gi].choices.length) formOpts.splice(gi, 1); }
      drawFormOpts();
      if (o === "add-g") $(`#wopts input[data-o=name][data-g="${formOpts.length - 1}"]`)?.focus();
      if (o === "add-c") $(`#wopts input[data-o=label][data-g="${gi}"][data-c="${formOpts[gi].choices.length - 1}"]`)?.focus();
    });
  }
  const box = $("#wimgs"), inp = $("#wi");
  if (!box || !inp) return;
  drawFormImgs();
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-m]"); if (!b) return;
    const i = +b.dataset.i, m = b.dataset.m;
    if (m === "del") formImgs.splice(i, 1);
    else { const j = m === "left" ? i - 1 : i + 1; if (j < 0 || j >= formImgs.length) return; [formImgs[i], formImgs[j]] = [formImgs[j], formImgs[i]]; }
    drawFormImgs();
  });
  inp.addEventListener("change", async () => {
    const files = [...inp.files]; inp.value = "";
    let full = false, bad = false;
    for (const f of files) {
      if (formImgs.length >= MAX_IMGS) { full = true; continue; }
      const d = await fitImage(f);
      if (d) formImgs.push(d); else bad = true;
    }
    if (full) toast(t("maxImgs"), true);
    if (bad) toast(t("notImage"), true);
    drawFormImgs();
  });
};
pages.dashboard.after = () => { if ($("#svc-edit")) initSvcEdit(); };
