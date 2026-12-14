// =====================================================================
// pages/admin.js — ผู้ดูแลระบบ
// =====================================================================
let payoutFilter = "ready"; // แท็บการเงิน: แสดงรายการไหน
let subjFilter = "pending"; // แท็บตัวกรอง: รออนุมัติ / อนุมัติแล้ว
let artFilter = "all", artQuery = ""; // แท็บผลงานทั้งหมด: กลุ่มสถานะ + คำค้น
const ART_GROUPS = [["all", () => true], ["available", (a) => saleStatus(a) === "available"], ["reserved", (a) => saleStatus(a) === "reserved"], ["paused", (a) => saleStatus(a) === "paused"],
  ["sold", (a) => saleStatus(a) === "sold"], ["portfolio", (a) => saleStatus(a) === "portfolio"], ["unpublished", (a) => a.status !== "published"], ["hidden", (a) => a.hidden]];
let userQuery = ""; // คำค้นในแท็บผู้ใช้ (คงไว้ตอนสลับกลุ่ม)
let userFilter = "all"; // แท็บผู้ใช้: ทั้งหมด / ศิลปิน / ลูกค้า / แอดมิน / ถูกระงับ
const USER_GROUPS = [["all", () => true], ["artist", (x) => x.role === "artist"], ["customer", (x) => x.role === "customer"], ["admin", (x) => x.role === "admin"], ["suspended", (x) => !!x.suspended]];
pages.admin = (tab = "reports") => {
  const u = meU();
  if (!u) return needLogin();
  if (u.role !== "admin") return onlyFor(t("role_admin"));
  const RS = { open: "warn", resolved: "ok", dismissed: "" };
  let body = "";
  if (tab === "reports") body = `<div class="card tw"><table><thead><tr><th>${t("artworkH")}</th><th>${t("reason")}</th><th>${t("reporter")}</th><th>${t("status")}</th><th></th></tr></thead><tbody>
    ${db.reports.map((r) => { const a = artwork(r.art); return a ? `<tr><td><div class="row" style="flex-wrap:nowrap"><img class="thumb" src="${a.img}" alt=""><a href="#/artwork/${a.id}">${esc(a.title)}</a></div></td><td><b>${t("r_" + r.reason)}</b><div class="xs muted">${esc(r.details)}</div></td>
      <td class="sm">${esc(user(r.by).name)}<div class="xs muted">${when(r.at)}</div></td><td><span class="pill ${RS[r.status]}">${t("rs_" + r.status)}</span>${a.hidden ? ` <span class="pill bad">${t("adminHidden")}</span>` : ""}</td>
      <td><div class="row" style="gap:.3rem;flex-wrap:nowrap"><button class="btn s ${a.hidden ? "line" : "bad"}" data-act="hide" data-id="${a.id}">${t(a.hidden ? "showIt" : "hideIt")}</button>
      ${r.status === "open" ? `<button class="btn ok s" data-act="report" data-id="${r.id}" data-v="resolved">${t("resolved")}</button><button class="btn line s" data-act="report" data-id="${r.id}" data-v="dismissed">${t("dismiss")}</button>` : ""}</div></td></tr>` : ""; }).join("") || `<tr><td colspan="5" class="muted">${t("noReports")}</td></tr>`}</tbody></table></div>`;
  if (tab === "artworks") {
    const inGroup = ART_GROUPS.find(([k]) => k === artFilter)?.[1] || (() => true);
    const rows = db.artworks.filter(inGroup).sort((x, y) => y.created - x.created);
    body = `<div class="searchbar"><input type="search" id="aq" value="${esc(artQuery)}" placeholder="${t("searchArtworksAdmin")}" aria-label="${t("searchArtworksAdmin")}"></div>
      <div class="chiprow" style="margin-bottom:1rem" role="group" aria-label="${t("status")}">${ART_GROUPS.map(([k, f]) => `<button data-act="art-filter" data-v="${k}" class="${artFilter === k ? "on" : ""}" aria-pressed="${artFilter === k}">${t("ag_" + k)} (${db.artworks.filter(f).length})</button>`).join("")}</div>
      <div class="card tw"><table><thead><tr><th></th><th>${t("artworkH")}</th><th>${t("format")}</th><th>${t("price")}</th><th>${t("status")}</th><th></th></tr></thead><tbody id="atbody">
      ${rows.map((a) => { const st = saleStatus(a); return `<tr><td><img class="thumb" src="${a.img}" alt=""></td>
        <td><a href="#/artwork/${a.id}">${esc(a.title)}</a><div class="xs muted">${esc(user(a.artist)?.name || "?")} · ${fmtDate(a.created)}</div></td>
        <td class="sm">${t(a.format)}</td><td class="sm">${a.purpose === "for_sale" ? baht(eff(a)) : "—"}</td>
        <td><div class="row" style="gap:.3rem"><span class="st-badge ${st}">${t(st)}</span>${a.status !== "published" ? `<span class="pill">${t(a.status)}</span>` : ""}${a.hidden ? `<span class="pill bad">${t("adminHidden")}</span>` : ""}</div>${a.orders ? `<div class="xs muted" style="margin-top:.2rem">${t("nOrdersArt", { n: a.orders })}</div>` : ""}</td>
        <td><div class="row" style="gap:.3rem;flex-wrap:nowrap"><button class="btn s ${a.hidden ? "line" : "bad"}" data-act="hide" data-id="${a.id}">${t(a.hidden ? "showIt" : "hideIt")}</button>
          <button class="btn ghost s${a.orders ? " dim" : ""}" data-act="admin-del-art" data-id="${a.id}" data-name="${esc(a.title)}" data-orders="${a.orders || 0}"${a.orders ? ` title="${esc(t("cantDeleteOrders"))}"` : ""}>${t("delete")}</button></div></td></tr>`; }).join("")
      || `<tr><td colspan="6" class="muted" style="text-align:center;padding:1.5rem">${t("finNone")}</td></tr>`}</tbody></table></div>`;
  }
  const inGroup = USER_GROUPS.find(([k]) => k === userFilter)?.[1] || (() => true);
  if (tab === "users") body = `<div class="searchbar"><input type="search" id="uq" value="${esc(userQuery)}" placeholder="${t("searchUsers")}" aria-label="${t("searchUsers")}"></div>
    <div class="chiprow" style="margin-bottom:1rem" role="group" aria-label="${t("type")}">${USER_GROUPS.map(([k, f]) => `<button data-act="user-filter" data-v="${k}" class="${userFilter === k ? "on" : ""}" aria-pressed="${userFilter === k}">${t("ug_" + k)} (${db.users.filter(f).length})</button>`).join("")}</div>
    <div class="card tw"><table><thead><tr><th>${t("name")}</th><th>${t("email")}</th><th>${t("type")}</th><th>${t("status")}</th><th>${t("actions")}</th></tr></thead><tbody id="utbody">
    ${db.users.filter(inGroup).map((x) => `<tr><td><div class="row" style="flex-wrap:nowrap">${av(x, "s")}${esc(x.name)}</div></td><td class="sm">${esc(x.email)}</td>
      <td>${x.id === u.id ? `<span class="pill">${t("role_admin")} (${t("you")})</span>` : `<select data-act="role" data-id="${x.id}" style="width:auto" aria-label="${t("type")}">${["customer", "artist", "admin"].map((r) => `<option value="${r}" ${r === x.role ? "selected" : ""}>${t("role_" + r)}</option>`).join("")}</select>`}</td>
      <td>${x.suspended ? `<span class="pill bad" title="${esc(x.suspended.reason)}">${t("suspendedL")}</span><div class="xs muted" style="max-width:200px">${esc(x.suspended.reason)}</div>` : `<span class="pill ok">${t("active")}</span>`}</td>
      <td>${x.id === u.id || x.role === "admin" ? "" : `<div class="row" style="gap:.3rem;flex-wrap:nowrap"><button class="btn line s" data-act="act-as" data-id="${x.id}">${t("actAs")}</button>
        ${x.suspended ? `<button class="btn ok s" data-act="unsuspend" data-id="${x.id}">${t("unsuspend")}</button>` : `<button class="btn bad s" data-act="suspend" data-id="${x.id}">${t("suspend")}</button>`}</div>`}</td></tr>`).join("")}</tbody></table></div>`;
  const artistSubs = TAGS.filter((x) => x.cat === "subject" && x.by), pendingSubs = artistSubs.filter((x) => x.status === "pending");
  if (tab === "subjects") {
    const st = (x) => x.status || "approved";
    const list = artistSubs.filter((x) => st(x) === subjFilter).sort((a, b) => (b.at || 0) - (a.at || 0));
    const uses = (tagId) => db.artworks.filter((a) => a.tags.includes(tagId)).length;
    const editable = subjFilter !== "approved";
    const btn = (act, cls, label, x) => `<button class="btn ${cls} s" data-act="${act}" data-id="${x.id}" data-name="${esc(x[lang])}" data-uses="${uses(x.id)}">${t(label)}</button>`;
    body = `<p class="xs muted" style="margin:.2rem 0 1rem">🏷️ ${t("subjAdminExplain")}</p>
      <div class="chiprow" style="margin-bottom:1rem">${["pending", "approved", "rejected"].map((k) => `<button data-act="subj-filter" data-v="${k}" class="${subjFilter === k ? "on" : ""}">${t("sf_" + k)} (${artistSubs.filter((x) => st(x) === k).length})</button>`).join("")}</div>
      <div class="card tw"><table><thead><tr><th>${t("subSubjectH")}</th><th>${t("underH")}</th><th>${t("addedByH")}</th><th>${t("usedInH")}</th><th></th></tr></thead><tbody>
      ${list.map((x) => `<tr><td>${editable ? `<div class="row" style="gap:.4rem;flex-wrap:nowrap;min-width:280px"><input type="text" class="tg-en" value="${esc(x.en)}" maxlength="40" aria-label="English" placeholder="English"><input type="text" class="tg-th" value="${esc(x.th)}" maxlength="40" aria-label="ไทย" placeholder="ไทย"></div><div class="xs muted" style="margin-top:.2rem">${t("tagNamesHint")}</div>`
          : `<b>${esc(x[lang])}</b>${x.en !== x.th ? `<div class="xs muted">${esc(lang === "th" ? x.en : x.th)}</div>` : ""}`}</td>
        <td class="sm">${esc(tagById(x.parent)[lang])}</td>
        <td class="sm">${esc(user(x.by)?.name || "?")}${x.at ? `<div class="xs muted">${fmtDate(x.at)}</div>` : ""}</td>
        <td class="sm">${t("usedInN", { n: uses(x.id) })}</td>
        <td><div class="row" style="gap:.3rem;flex-wrap:nowrap">${editable ? btn("tag-approve", "ok", "addToFilters", x) : btn("tag-reject", "line", "removeFromFilters", x)}${subjFilter === "pending" ? btn("tag-reject", "line", "notAFilter", x) : ""}${btn("tag-delete", "ghost", "deleteL", x)}</div></td></tr>`).join("")
        || `<tr><td colspan="5" class="muted" style="text-align:center;padding:1.5rem">${t(subjFilter === "pending" ? "noPendingSubs" : "finNone")}</td></tr>`}</tbody></table></div>`;
  }
  if (tab === "payouts") {
    const rows = (db.payouts || []).map((o) => ({ ...o, m: payoutCalc(o.items, o.shipping, o.rate), ps: payoutState(o) }));
    const sum = (f, k) => rows.filter(f).reduce((s, o) => s + o.m[k], 0);
    const pf = payoutFilter;
    const shown = rows.filter((o) => pf === "all" || o.ps === pf);
    body = `<div class="stats" style="margin-top:0">
        <div class="stat"><b>${baht(sum((o) => o.ps !== "released", "toArtist"))}</b><span class="sm muted">${t("finHeldAll")}</span></div>
        <div class="stat"><b>${baht(sum((o) => o.ps === "ready", "toArtist"))}</b><span class="sm muted">${t("finReady", { n: rows.filter((o) => o.ps === "ready").length })}</span></div>
        <div class="stat"><b>${baht(sum((o) => o.ps === "released", "toArtist"))}</b><span class="sm muted">${t("finReleased")}</span></div>
        <div class="stat"><b>${baht(sum(() => true, "fee"))}</b><span class="sm muted">${t("finFees")}</span></div></div>
      <p class="xs muted" style="margin:.2rem 0 1rem">🔒 ${t("finExplain")}</p>
      <div class="chiprow" style="margin-bottom:1rem">${["ready", "held", "released", "all"].map((k) => `<button data-act="payout-filter" data-v="${k}" class="${pf === k ? "on" : ""}">${t(k === "all" ? "allL" : "ps_" + k)} (${k === "all" ? rows.length : rows.filter((o) => o.ps === k).length})</button>`).join("")}</div>
      <div class="card tw"><table><thead><tr><th>${t("order")}</th><th>${t("artist")}</th><th>${t("buyer")}</th><th>${t("finItems")}</th><th>${t("finFee")}</th><th>${t("shipping")}</th><th>${t("finToArtist")}</th><th>${t("status")}</th><th></th></tr></thead><tbody>
      ${shown.map((o) => `<tr><td><b>#${o.id}</b><div class="xs muted">${fmtDate(o.at)}</div></td><td class="sm">${esc(user(o.artist)?.name || "?")}</td><td class="sm">${esc(user(o.buyer)?.name || "?")}</td>
        <td>${baht(o.m.items)}</td><td class="sm muted">−${baht(o.m.fee)} <span class="xs">(${Math.round(o.rate * 100)}%)</span></td><td class="sm">${baht(o.m.shipping)}</td><td><b>${baht(o.m.toArtist)}</b></td>
        <td><span class="pill ${o.ps === "released" ? "ok" : o.ps === "ready" ? "wine" : "warn"}">${t("ps_" + o.ps)}</span><div class="xs muted">${o.ps === "released" ? `${fmtDate(o.payoutAt)} · ${esc(o.payoutRef)}` : t("o_" + o.status)}</div></td>
        <td>${o.ps === "ready" ? `<button class="btn ok s" data-act="payout" data-id="${o.id}" data-amt="${o.m.toArtist}" data-artist="${esc(user(o.artist)?.name || "")}">${t("releaseBtn")}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="9" class="muted" style="text-align:center;padding:1.5rem">${t("finNone")}</td></tr>`}</tbody></table></div>`;
  }
  return `<div class="wrap page">${head("", t("adminTitle"))}
    <div class="stats"><div class="stat"><b>${db.users.length}</b><span class="sm muted">${t("users")}</span></div><div class="stat"><b>${db.users.filter((x) => x.role === "artist").length}</b><span class="sm muted">${t("artists")}</span></div>
      <div class="stat"><b>${db.artworks.filter(visible).length}</b><span class="sm muted">${t("visibleWorks")}</span></div><div class="stat"><b>${db.stats?.orders ?? 0}</b><span class="sm muted">${t("ordersN")}</span></div>
      <div class="stat"><b>${db.stats?.commissions ?? 0}</b><span class="sm muted">${t("commissions")}</span></div><div class="stat"><b>${db.reports.filter((r) => r.status === "open").length}</b><span class="sm muted">${t("openReports")}</span></div><a class="stat" href="#/admin/users"><b>${db.users.filter((x) => x.suspended).length}</b><span class="sm muted">${t("suspendedN")}</span></a></div>
    <div class="tabs">${[["reports", "reports"], ["payouts", "payoutsTab"], ["subjects", "subjectsTab"], ["artworks", "allArtworks"], ["users", "users"]].map(([k, l]) => `<button data-go="#/admin/${k}" class="${tab === k ? "on" : ""}">${t(l)}${k === "subjects" && pendingSubs.length ? ` <span class="nb">${pendingSubs.length}</span>` : ""}</button>`).join("")}</div>${body}</div>`;
};

pages.admin.after = () => {
  const q = $("#uq");
  // ช่องค้นหาในแท็บผู้ใช้ / ผลงาน: กรองแถวในตาราง และจำคำค้นไว้ตอนสลับกลุ่ม
  const bind = (inp, body, save) => {
    if (!inp) return;
    const apply = () => { save(inp.value); const v = inp.value.trim().toLowerCase(); $$(body + " tr").forEach((tr) => tr.classList.toggle("hide", !!v && !tr.textContent.toLowerCase().includes(v))); };
    inp.addEventListener("input", apply); apply();
  };
  bind(q, "#utbody", (v) => { userQuery = v; });
  bind($("#aq"), "#atbody", (v) => { artQuery = v; });
};
const suspendedPage = (u) => `<div class="narrow page"><div class="empty" style="border-style:solid;border-color:var(--bad)">
  <h2 style="color:var(--bad)">${t("accountSuspended")}</h2><p>${t("suspendedMsg", { r: esc(u.suspended.reason) })}</p>
  ${db.impersonator ? `<button class="btn" data-act="stop-act">${t("backToAdmin")}</button>` : `<button class="btn line" data-act="logout">${t("signOut")}</button>`}</div></div>`;
