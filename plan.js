/* Công cụ vẽ mặt bằng tầng trệt. Chỉ mở khi bấm "Vẽ mặt bằng". Đơn vị cm, tường nằm ngang hoặc thẳng đứng. */
(function () {
"use strict";
const E = window.Engine;
const KIND = { cc: ["Cửa chính", 140, 270, "#c0392b"], cp: ["Cửa phòng", 90, 220, "#8d6e63"], cs: ["Cửa sổ", 120, 140, "#1e6fd9"], ch: ["Cửa hậu, phụ", 90, 220, "#e67e22"], wc: ["Cửa vệ sinh", 70, 210, "#00897b"] };
const SIZES = { cc: [[140, 270], [180, 270], [240, 270]], cp: [[80, 220], [90, 220]], cs: [[90, 120], [120, 140], [160, 140], [200, 140]], ch: [[80, 220], [90, 220]], wc: [[70, 210], [80, 210]] };
const RT = { pk: ["Phòng khách", "#2e7d32"], pn: ["Phòng ngủ", "#1565c0"], pb: ["Bếp, ăn", "#ef6c00"], pt: ["Phòng thờ", "#6a1b9a"], wc: ["Vệ sinh", "#00838f"], pa: ["Phòng ăn", "#b8860b"], kho: ["Kho, phụ", "#6d4c41"], hl: ["Hành lang", "#546e7a"] };
const ZOOMS = [15, 25, 40, 60, 90, 130];
const nf = (x, d) => x.toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 1 : d });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Vẽ SVG (dùng cho cả bản vẽ chỉnh sửa và hình nhỏ ở trang kết quả) ---------- */
function hostOf(p, d, strict) {
  for (const [x1, y1, x2, y2, t] of p.w) {
    if (y1 === y2 && Math.abs(d[2] - y1) <= t / 2 + 5 && d[1] >= x1 - 5 && d[1] <= x2 + 5) return { h: true, t };
    if (x1 === x2 && Math.abs(d[1] - x1) <= t / 2 + 5 && d[2] >= y1 - 5 && d[2] <= y2 + 5) return { h: false, t };
  }
  return strict ? null : { h: true, t: 10 };
}
function render(p, o) {
  const sum = o.sum || E.summarize(p), [vx, vy, vw, vh] = o.vb, sc = o.scale, fs = (o.fs || 11) / sc;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${nf(vw * sc, 0)}" height="${nf(vh * sc, 0)}" viewBox="${vx} ${vy} ${vw} ${vh}" font-family="Be Vietnam Pro,Arial,sans-serif" role="img" aria-label="Mặt bằng nhà">`;
  s += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff"/>`;
  if (o.grid) {
    for (let x = Math.ceil(vx / 100) * 100; x <= vx + vw; x += 100) s += `<line x1="${x}" y1="${vy}" x2="${x}" y2="${vy + vh}" stroke="${x % 500 ? "#e6ebe9" : "#c9d3cf"}" stroke-width="${1 / sc}"/>`;
    for (let y = Math.ceil(vy / 100) * 100; y <= vy + vh; y += 100) s += `<line x1="${vx}" y1="${y}" x2="${vx + vw}" y2="${y}" stroke="${y % 500 ? "#e6ebe9" : "#c9d3cf"}" stroke-width="${1 / sc}"/>`;
    for (let x = Math.ceil(vx / 500) * 500; x <= vx + vw; x += 500) s += `<text x="${x + 3}" y="${vy + fs}" font-size="${fs}" fill="#8aa09a">${x / 100} m</text>`;
    for (let y = Math.ceil(vy / 500) * 500; y <= vy + vh; y += 500) if (y > vy) s += `<text x="${vx + 3}" y="${y - 3}" font-size="${fs}" fill="#8aa09a">${y / 100} m</text>`;
  }
  p.w.forEach(([x1, y1, x2, y2, t]) => { s += `<rect x="${x1 - t / 2}" y="${y1 - t / 2}" width="${x2 - x1 + t}" height="${y2 - y1 + t}" fill="${t === 20 ? "#263238" : "#78909c"}"/>`; });
  p.d.forEach(d => {
    const [k, cx, cy, w] = d, hs = hostOf(p, d), col = KIND[k][3], t = hs.t;
    if (hs.h) s += `<rect x="${cx - w / 2}" y="${cy - t / 2 - 1}" width="${w}" height="${t + 2}" fill="#fff"/>`;
    else s += `<rect x="${cx - t / 2 - 1}" y="${cy - w / 2}" width="${t + 2}" height="${w}" fill="#fff"/>`;
    const sw = Math.max(3, 2 / sc);
    if (k === "cs") {
      if (hs.h) s += `<line x1="${cx - w / 2}" y1="${cy - 2}" x2="${cx + w / 2}" y2="${cy - 2}" stroke="${col}" stroke-width="${sw}"/><line x1="${cx - w / 2}" y1="${cy + 2}" x2="${cx + w / 2}" y2="${cy + 2}" stroke="${col}" stroke-width="${sw}"/>`;
      else s += `<line x1="${cx - 2}" y1="${cy - w / 2}" x2="${cx - 2}" y2="${cy + w / 2}" stroke="${col}" stroke-width="${sw}"/><line x1="${cx + 2}" y1="${cy - w / 2}" x2="${cx + 2}" y2="${cy + w / 2}" stroke="${col}" stroke-width="${sw}"/>`;
    } else if (hs.h) s += `<path d="M${cx - w / 2} ${cy} V${cy - w} A${w} ${w} 0 0 1 ${cx + w / 2} ${cy}" fill="none" stroke="${col}" stroke-width="${sw}"/><line x1="${cx - w / 2}" y1="${cy}" x2="${cx + w / 2}" y2="${cy}" stroke="${col}" stroke-width="${sw}"/>`;
    else s += `<path d="M${cx} ${cy - w / 2} H${cx + w} A${w} ${w} 0 0 1 ${cx} ${cy + w / 2}" fill="none" stroke="${col}" stroke-width="${sw}"/><line x1="${cx}" y1="${cy - w / 2}" x2="${cx}" y2="${cy + w / 2}" stroke="${col}" stroke-width="${sw}"/>`;
    if (o.labels && sc >= .3) s += `<text x="${hs.h ? cx : cx + t / 2 + 6}" y="${hs.h ? cy - t / 2 - 5 : cy}" text-anchor="${hs.h ? "middle" : "start"}" font-size="${fs * .9}" fill="${col}">${nf(w / 100, 2)}×${nf(d[4] / 100, 2)}</text>`;
  });
  if (o.labels) p.w.forEach(([x1, y1, x2, y2, t]) => {
    const len = (x2 - x1) + (y2 - y1); if (len < 80) return;
    const h = y1 === y2;
    s += `<text x="${h ? (x1 + x2) / 2 : x1 + t / 2 + 5}" y="${h ? y1 + t / 2 + fs : (y1 + y2) / 2 + fs / 3}" text-anchor="${h ? "middle" : "start"}" font-size="${fs * .9}" fill="#455a64">${nf(len / 100, 2)}</text>`;
  });
  p.r.forEach(([t, x, y], i) => {
    const ri = sum && sum.rooms ? sum.rooms[i] : null, bad = ri && !ri.ok;
    const nm = RT[t][0], ar = ri && ri.ok && ri.a != null ? nf(ri.a, 1) + " m²" : "";
    s += `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs * 1.1}" font-weight="700" fill="${bad ? "#c0392b" : RT[t][1]}">${esc(nm)}${bad ? " ?" : ""}</text>`;
    if (ar) s += `<text x="${x}" y="${y + fs * 1.3}" text-anchor="middle" font-size="${fs}" fill="${RT[t][1]}">${ar}</text>`;
  });
  if (o.start) s += `<circle cx="${o.start[0]}" cy="${o.start[1]}" r="${7 / sc}" fill="#e8742a" stroke="#fff" stroke-width="${2 / sc}"/>`;
  if (o.ghost && o.start) s += `<line x1="${o.start[0]}" y1="${o.start[1]}" x2="${o.ghost[0]}" y2="${o.ghost[1]}" stroke="#e8742a" stroke-width="${3 / sc}" stroke-dasharray="${8 / sc} ${5 / sc}"/><text x="${o.ghost[0] + 8 / sc}" y="${o.ghost[1] - 8 / sc}" font-size="${fs * 1.1}" fill="#e8742a" font-weight="700">${nf(Math.abs(o.ghost[0] - o.start[0]) + Math.abs(o.ghost[1] - o.start[1]) > 0 ? (Math.abs(o.ghost[0] - o.start[0]) + Math.abs(o.ghost[1] - o.start[1])) / 100 : 0, 2)} m</text>`;
  return s + "</svg>";
}
function thumb(plan, maxW) {
  const p = E.planClean(plan); if (!p.w.length) return "";
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  p.w.forEach(([a, b, c, d, t]) => { x0 = Math.min(x0, a - t / 2); y0 = Math.min(y0, b - t / 2); x1 = Math.max(x1, c + t / 2); y1 = Math.max(y1, d + t / 2); });
  const vb = [x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120], sc = Math.min(1, (maxW || 340) / vb[2]);
  return `<div style="overflow:auto;border:1px solid var(--line);border-radius:10px;background:#fff;text-align:center">${render(p, { vb, scale: sc, labels: true, fs: 10 + 4 * (1 - sc) })}</div>`;
}

/* ---------- Trình soạn ---------- */
let root = null, st, hist, tool, opts, zi, start, ghost, kind, dw, dh, rtype, wt, dirty, tm;
const $ = id => document.getElementById(id);
function build() {
  root = document.createElement("div"); root.className = "pe"; root.id = "pe"; root.hidden = true;
  root.innerHTML = `<div class="pe-top"><button type="button" id="peCancel" class="pe-b">Hủy</button><b>Vẽ mặt bằng tầng trệt</b><button type="button" id="peOk" class="pe-b ok">Xong</button></div>
  <div class="pe-tools" id="peTools"></div><div class="pe-opts" id="peOpts"></div>
  <div class="pe-wrap" id="peWrap"><div id="peBox"></div></div><div class="pe-stat" id="peStat"></div><div class="pe-toast" id="peToast" hidden></div>`;
  document.body.appendChild(root);
  $("peCancel").onclick = () => { if (!dirty || confirm("Bỏ các thay đổi vừa vẽ?")) close(); };
  $("peOk").onclick = finish;
  $("peTools").onclick = e => {
    const b = e.target.closest("button[data-t]"); if (!b) return;
    const t = b.dataset.t;
    if (t === "undo") { if (hist.length) { st = hist.pop(); start = null; dirty = true; draw(); } return; }
    if (t === "frame") return frame();
    if (t === "clear") { if (st.w.length && confirm("Xóa hết bản vẽ?")) { push(); st = { w: [], d: [], r: [] }; start = null; draw(); } return; }
    if (t === "zin") return zoom(1);
    if (t === "zout") return zoom(-1);
    if (t === "fit") return fit();
    tool = t; start = null; ghost = null; draw();
  };
  $("peOpts").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.wt) wt = +b.dataset.wt;
    else if (b.dataset.k) { kind = b.dataset.k; dw = KIND[kind][1]; dh = KIND[kind][2]; }
    else if (b.dataset.sz) { const [a, c] = b.dataset.sz.split(",").map(Number); dw = a; dh = c; }
    else if (b.dataset.rt) rtype = b.dataset.rt;
    else if (b.dataset.act === "stop") { start = null; ghost = null; }
    draw();
  };
  $("peOpts").oninput = e => { const i = e.target; if (i.hasAttribute("data-dw")) dw = Math.max(40, Math.min(400, Math.round((+i.value || 0) * 100))); if (i.hasAttribute("data-dh")) dh = Math.max(40, Math.min(400, Math.round((+i.value || 0) * 100))); };
  const wrap = $("peWrap");
  wrap.addEventListener("click", e => { const q = pt(e); if (q) tap(q[0], q[1]); });
  wrap.addEventListener("pointermove", e => {
    if (tool !== "wall" || !start || e.pointerType !== "mouse") return;
    const q = pt(e); if (!q) return;
    const [x, y] = snap(q[0], q[1]), dx = Math.abs(x - start[0]), dy = Math.abs(y - start[1]);
    ghost = dx >= dy ? [x, start[1]] : [start[0], y]; paint();
  });
}
const scale = () => ZOOMS[zi] / 100;
const world = () => {
  let mx = 0, my = 0; st.w.forEach(w => { mx = Math.max(mx, w[2] + 200); my = Math.max(my, w[3] + 200); });
  return [Math.max(1400, mx, opts.W * 100 + 500), Math.max(1600, my, opts.L * 100 + 500)];
};
function pt(e) {
  const svg = $("peBox").querySelector("svg"); if (!svg) return null;
  const r = svg.getBoundingClientRect(), sc = scale();
  return [(e.clientX - r.left) / sc, (e.clientY - r.top) / sc];
}
const step = () => (ZOOMS[zi] >= 60 ? 10 : 25);
function snap(x, y) {
  const s = step(), tol = 10 / scale();
  let sx = Math.round(x / s) * s, sy = Math.round(y / s) * s, bx = tol, by = tol;
  const test = (px, py) => { if (Math.abs(x - px) < bx) { bx = Math.abs(x - px); sx = px; } if (Math.abs(y - py) < by) { by = Math.abs(y - py); sy = py; } };
  st.w.forEach(w => { test(w[0], w[1]); test(w[2], w[3]); });
  if (start) test(start[0], start[1]);
  return [Math.max(0, Math.min(6000, sx)), Math.max(0, Math.min(6000, sy))];
}
function push() { hist.push(JSON.parse(JSON.stringify(st))); if (hist.length > 60) hist.shift(); dirty = true; }
function toast(m) { const t = $("peToast"); t.textContent = m; t.hidden = false; clearTimeout(tm); tm = setTimeout(() => t.hidden = true, 2600); }
const clean = () => { st = E.planClean(st); };

function tap(x, y) {
  if (tool === "wall") {
    const [px, py] = snap(x, y);
    if (!start) { start = [px, py]; ghost = null; return draw(); }
    const dx = Math.abs(px - start[0]), dy = Math.abs(py - start[1]);
    const ex = dx >= dy ? px : start[0], ey = dx >= dy ? start[1] : py;
    if (Math.abs(ex - start[0]) + Math.abs(ey - start[1]) < 20) { start = null; ghost = null; return draw(); }
    push(); st.w.push([start[0], start[1], ex, ey, wt]); clean(); start = [ex, ey]; ghost = null; draw();
  } else if (tool === "door") placeDoor(x, y);
  else if (tool === "room") addRoom(x, y);
  else if (tool === "del") del(x, y);
}
function distSeg(w, x, y) {
  const [x1, y1, x2, y2] = w, h = y1 === y2, al = h ? x : y, pe = h ? y : x, c = h ? y1 : x1, a = h ? x1 : y1, b = h ? x2 : y2;
  return Math.hypot(al - Math.min(b, Math.max(a, al)), pe - c);
}
function placeDoor(x, y) {
  const sc = scale(); let best = null, bd = 1e9;
  st.w.forEach((w, i) => { const dd = distSeg(w, x, y); if (dd < bd) { bd = dd; best = { w, i }; } });
  if (!best || bd > best.w[4] / 2 + 16 / sc) return toast("Chạm vào một bức tường để đặt cửa.");
  const [x1, y1, x2, y2, t] = best.w, h = y1 === y2, a = h ? x1 : y1, b = h ? x2 : y2;
  if (b - a < dw + 10) return toast(`Đoạn tường dài ${nf((b - a) / 100, 2)} m, ngắn hơn cửa ${nf(dw / 100, 2)} m.`);
  let pos = Math.round((h ? x : y) / 5) * 5; pos = Math.max(a + dw / 2, Math.min(b - dw / 2, pos));
  pos = Math.round(pos / 5) * 5;
  push(); st.d.push([kind, h ? pos : x1, h ? y1 : pos, dw, dh]); clean(); draw();
}
function addRoom(x, y) {
  push(); st.r.push([rtype, Math.round(x / 5) * 5, Math.round(y / 5) * 5]); clean();
  const s = E.summarize(st), i = st.r.length - 1, ri = s.ok ? s.rooms[i] : null;
  if (!ri || !ri.ok) { st = hist.pop(); toast(ri ? ri.msg : (s.msg || "Chưa vẽ được.")); return draw(); }
  if (ri.dup != null) { st.r.pop(); st.r[ri.dup][0] = rtype; toast("Đã đổi tên phòng này."); }
  draw();
}
function del(x, y) {
  const sc = scale(), tol = 14 / sc;
  let i = st.d.findIndex(d => { const hs = hostOf(st, d); const al = hs.h ? Math.abs(d[1] - x) : Math.abs(d[2] - y), pe = hs.h ? Math.abs(d[2] - y) : Math.abs(d[1] - x); return al <= d[3] / 2 && pe <= hs.t / 2 + tol; });
  if (i >= 0) { push(); st.d.splice(i, 1); return draw(); }
  i = st.r.findIndex(r => Math.abs(r[1] - x) <= 40 / sc * 1.2 + 30 && Math.abs(r[2] - y) <= 24 / sc);
  if (i >= 0) { push(); st.r.splice(i, 1); clean(); return draw(); }
  let bi = -1, bd = 1e9; st.w.forEach((w, j) => { const dd = distSeg(w, x, y) - w[4] / 2; if (dd < bd) { bd = dd; bi = j; } });
  if (bi >= 0 && bd <= 12 / sc) {
    push(); st.w.splice(bi, 1);
    clean(); st.d = st.d.filter(d => hostOf(st, d, true)); const s = E.summarize(st); if (s.ok) st.r = st.r.filter((r, k) => s.rooms[k] && s.rooms[k].ok); clean(); return draw();
  }
  toast("Chạm vào tường, cửa hoặc tên phòng cần xóa.");
}
function frame() {
  if (st.w.length && !confirm("Thay bản vẽ hiện tại bằng khung nhà mới?")) return;
  push(); const t = +opts.tuong === 20 ? 20 : 10, W = Math.round(opts.W * 100), L = Math.round(opts.L * 100), x0 = 100 + t / 2, y0 = 100 + t / 2, x1 = 100 + W - t / 2, y1 = 100 + L - t / 2;
  st = { w: [[x0, y0, x1, y0, t], [x0, y1, x1, y1, t], [x0, y0, x0, y1, t], [x1, y0, x1, y1, t]], d: [], r: [] };
  clean(); start = null; draw(); fit();
  toast(`Đã tạo khung nhà ${nf(opts.W)} × ${nf(opts.L)} m. Chạm "Tường" để ngăn phòng.`);
}
function zoom(d) {
  const wrap = $("peWrap"), sc0 = scale(), cx = (wrap.scrollLeft + wrap.clientWidth / 2) / sc0, cy = (wrap.scrollTop + wrap.clientHeight / 2) / sc0;
  zi = Math.max(0, Math.min(ZOOMS.length - 1, zi + d)); draw();
  const sc = scale(); wrap.scrollLeft = cx * sc - wrap.clientWidth / 2; wrap.scrollTop = cy * sc - wrap.clientHeight / 2;
}
function fit() {
  const wrap = $("peWrap"), [WW, HH] = st.w.length ? bboxW() : [opts.W * 100 + 300, opts.L * 100 + 300];
  const z = Math.min(wrap.clientWidth / WW, wrap.clientHeight / HH) * 100;
  zi = 0; ZOOMS.forEach((v, i) => { if (v <= z) zi = i; }); draw();
  wrap.scrollLeft = 0; wrap.scrollTop = 0;
}
function bboxW() { let mx = 0, my = 0; st.w.forEach(w => { mx = Math.max(mx, w[2] + 150); my = Math.max(my, w[3] + 150); }); return [mx, my]; }

function btn(a, label, on, extra) { return `<button type="button" ${a} aria-pressed="${on ? "true" : "false"}" ${extra || ""}>${label}</button>`; }
function drawBars() {
  const T = (t, l) => btn(`data-t="${t}"`, l, tool === t, `class="${tool === t ? "on" : ""}"`);
  $("peTools").innerHTML = T("wall", "Tường") + T("door", "Cửa") + T("room", "Phòng") + T("del", "Xóa") +
    `<span class="sep"></span><button type="button" data-t="undo" aria-label="Hoàn tác" ${hist.length ? "" : "disabled"}>↶ Lùi</button><button type="button" data-t="frame">Khung nhà</button><button type="button" data-t="zout" aria-label="Thu nhỏ">−</button><button type="button" data-t="zin" aria-label="Phóng to">+</button><button type="button" data-t="fit">Vừa</button><button type="button" data-t="clear">Xóa hết</button>`;
  let o = "";
  if (tool === "wall") {
    o = `<span>Dày:</span>${btn('data-wt="10"', "Tường 10", wt === 10)}${btn('data-wt="20"', "Tường 20", wt === 20)}`;
    o += start ? `<button type="button" data-act="stop" class="warn">Dừng nối tường</button><small>Chạm điểm tiếp theo. Tường tự thẳng ngang hoặc đứng.</small>` : `<small>Chạm điểm đầu của tường, rồi chạm điểm cuối.</small>`;
  } else if (tool === "door") {
    o = Object.keys(KIND).map(k => btn(`data-k="${k}"`, KIND[k][0], kind === k)).join("") + `<br><span>Cỡ:</span>` +
      SIZES[kind].map(([a, c]) => btn(`data-sz="${a},${c}"`, `${nf(a / 100, 2)}×${nf(c / 100, 2)}`, dw === a && dh === c)).join("") +
      `<label>Rộng <input type="number" step="0.05" min="0.4" max="4" value="${dw / 100}" data-dw inputmode="decimal"></label><label>Cao <input type="number" step="0.05" min="0.4" max="4" value="${dh / 100}" data-dh inputmode="decimal"></label><small>Chạm vào tường để đặt cửa.</small>`;
  } else if (tool === "room") {
    o = Object.keys(RT).map(k => btn(`data-rt="${k}"`, RT[k][0], rtype === k)).join("") + `<small>Chọn loại phòng, rồi chạm vào giữa phòng đã có tường kín.</small>`;
  } else o = `<small>Chạm vào tường, cửa hoặc tên phòng để xóa.</small>`;
  const ob = $("peOpts"); if (!ob.contains(document.activeElement) || document.activeElement.tagName !== "INPUT") ob.innerHTML = o;
}
function drawStat() {
  const s = E.summarize(st); let h = "";
  if (!st.w.length) h = "Chưa có tường. Bấm “Khung nhà” để tạo nhanh theo kích thước đã nhập, hoặc chạm “Tường” để tự vẽ.";
  else if (!s.ok) h = `<b class="bad">${esc(s.msg)}</b>`;
  else {
    h = `Tường 10: <b>${nf(s.ext10 + s.int10)} m</b> · Tường 20: <b>${nf(s.ext20 + s.int20)} m</b> · Cửa đi ${s.d.cc.n + s.d.cp.n + s.d.ch.n + s.d.wc.n}, cửa sổ ${s.d.cs.n} · Sàn trong nhà <b>${nf(s.Ain, 1)} m²</b>`;
    if (s.dangling) h += `<br><span class="bad">Có ${s.dangling} đầu tường chưa nối với tường khác.</span>`;
    if (s.unmarked.n) h += `<br>Còn ${s.unmarked.n} khoảng kín chưa gắn tên phòng (${nf(s.unmarked.a, 0)} m²).`;
  }
  $("peStat").innerHTML = h;
}
function paint() {
  const [WW, HH] = world(), sc = scale(), wrap = $("peWrap"), l = wrap.scrollLeft, t = wrap.scrollTop;
  $("peBox").innerHTML = render(st, { vb: [0, 0, WW, HH], scale: sc, grid: true, labels: true, start, ghost, fs: 11 });
  wrap.scrollLeft = l; wrap.scrollTop = t;
}
function draw() { drawBars(); paint(); drawStat(); }
function close() { root.hidden = true; document.body.classList.remove("pe-open"); }
function finish() {
  clean();
  if (!st.w.length) { opts.onDone(null); return close(); }
  const s = E.summarize(st);
  if (!s.ok) return alert(s.msg);
  if (s.dangling && !confirm(`Còn ${s.dangling} đầu tường chưa nối với tường khác. Vẫn dùng bản vẽ này?`)) return;
  opts.onDone(JSON.parse(JSON.stringify(st))); close();
}
function open(o) {
  if (!root) build();
  opts = Object.assign({ W: 5, L: 16, tuong: "10", onDone() {} }, o);
  st = E.planClean(o.plan); hist = []; tool = "wall"; start = null; ghost = null; kind = "cs"; dw = 120; dh = 140; rtype = "pn"; wt = +opts.tuong === 20 ? 20 : 10; zi = 2; dirty = false;
  root.hidden = false; document.body.classList.add("pe-open");
  draw();
  if (!st.w.length) toast("Bấm “Khung nhà” để bắt đầu nhanh."); else fit();
}
window.PlanEditor = { open, svg: thumb, render, KIND, RT };
})();
