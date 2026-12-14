/* Lõi tính dự toán sơ bộ nhà ở thấp tầng. Không phụ thuộc giao diện, chạy được cả trong trình duyệt và Node. */
(function (g) {
"use strict";

/* ================= ĐƠN GIÁ MẶC ĐỊNH =================
   [khóa, tên, đơn vị, giá, loại mức trang bị (g gạch, s sơn, c cửa, v vệ sinh, d điện, 0 không), nhóm] */
const GROUPS = ["Xi măng, cát, đá, gạch", "Thép, phụ liệu kết cấu", "Móng đặc biệt", "Mái", "Gạch lát, sơn, la phông", "Cửa, lan can", "Điện", "Nước, thiết bị vệ sinh", "Nhân công, nhà thầu", "Ngoài nhà", "Thiết kế, giấy phép"];
const LIST = [
["xm","Xi măng PCB40","bao 50kg",90000,0,0],["cv","Cát vàng (đổ bê tông)","m³",500000,0,0],["cx","Cát xây tô","m³",400000,0,0],["cl","Cát san lấp","m³",300000,0,0],
["d12","Đá 1×2","m³",450000,0,0],["d46","Đá 4×6","m³",380000,0,0],["go","Gạch ống 8×8×18","viên",1300,0,0],["gt","Gạch thẻ 4×8×18","viên",1300,0,0],
["t6","Thép Ø6","kg",15500,0,1],["t8","Thép Ø8","kg",15500,0,1],["t10","Thép Ø10","cây 11,7m",105000,0,1],["t12","Thép Ø12","cây 11,7m",150000,0,1],["t14","Thép Ø14","cây 11,7m",205000,0,1],["t16","Thép Ø16","cây 11,7m",268000,0,1],["t18","Thép Ø18","cây 11,7m",340000,0,1],
["kem","Kẽm buộc","kg",25000,0,1],["dinh","Đinh các loại","kg",25000,0,1],["copha","Cốp pha (thuê, hao hụt)","m²",60000,0,1],["dao","Đào, đắp đất móng","m³",150000,0,1],
["cu","Cừ tràm 4m","cây",35000,0,2],["coc","Cọc BTCT 200×200","m",190000,0,2],["epcoc","Công ép cọc","m",60000,0,2],
["ton","Tôn lạnh màu","m²",135000,0,3],["ngoi","Ngói lợp","viên",17000,0,3],["noc","Ngói nóc","viên",30000,0,3],["xg","Xà gồ thép hộp mạ 40×80","cây 6m",190000,0,3],["keo","Kèo thép hộp mạ 50×100","cây 6m",300000,0,3],["lito","Li tô thép hộp mạ 25×25","cây 6m",75000,0,3],["pk","Úp nóc, diềm, máng xối","m",75000,0,3],["vit","Vít bắn mái","con",600,0,3],["ct","Chống thấm","kg",70000,0,3],
["g60","Gạch lát 60×60","m²",170000,"g",4],["g80","Gạch lát 80×80","m²",240000,"g",4],["g50","Gạch lát 50×50","m²",125000,"g",4],["gwn","Gạch nền WC chống trượt","m²",130000,"g",4],["gop","Gạch ốp tường WC, bếp","m²",150000,"g",4],["keog","Keo dán gạch","bao 25kg",160000,0,4],["ron","Keo chà ron","kg",25000,0,4],
["bot","Bột trét tường","bao 40kg",320000,"s",4],["lot","Sơn lót","thùng 18L",1300000,"s",4],["snt","Sơn phủ trong nhà","thùng 18L",1200000,"s",4],["sng","Sơn phủ ngoài trời","thùng 18L",2100000,"s",4],
["tc","La phông thạch cao (trọn công)","m²",175000,0,4],["pvc","La phông nhựa PVC (trọn công)","m²",140000,0,4],
["nhom","Cửa nhôm kính","m²",1500000,"c",5],["sat","Cửa sắt kính","m²",1300000,"c",5],["go_","Cửa gỗ","m²",2600000,"c",5],["cwc","Cửa WC nhôm","bộ",1300000,0,5],["khungbv","Khung sắt bảo vệ cửa sổ","m²",450000,0,5],
["den","Bóng đèn LED","cái",80000,"d",6],["oc","Ổ cắm đôi","cái",65000,"d",6],["cta","Công tắc","cái",30000,"d",6],["mat","Mặt + đế âm","bộ",20000,0,6],["quat","Quạt","cái",550000,"d",6],["cb","CB (aptomat)","cái",110000,"d",6],["tu","Tủ điện","cái",250000,0,6],
["d15","Dây điện 1,5mm²","cuộn 100m",650000,0,6],["d25","Dây điện 2,5mm²","cuộn 100m",1050000,0,6],["d60","Dây điện 6mm² (nguồn)","m",25000,0,6],["ong","Ống luồn dây","m",6000,0,6],
["cau","Bàn cầu","bộ",2200000,"v",7],["lava","Lavabo + vòi","bộ",900000,"v",7],["sen","Sen tắm","bộ",450000,"v",7],["xit","Vòi xịt + vòi hồ","bộ",250000,"v",7],["guong","Gương + kệ","bộ",300000,"v",7],["pheu","Phễu thu sàn","cái",90000,"v",7],["chau","Chậu rửa chén + vòi","bộ",1400000,"v",7],["bon","Bồn nước inox 1000L","cái",3200000,0,7],
["p21","Ống PVC Ø21","cây 4m",35000,0,7],["p27","Ống PVC Ø27","cây 4m",50000,0,7],["p34","Ống PVC Ø34","cây 4m",70000,0,7],["p60","Ống PVC Ø60","cây 4m",130000,0,7],["p90","Ống PVC Ø90","cây 4m",200000,0,7],["p114","Ống PVC Ø114","cây 4m",300000,0,7],["phukien","Co, tê, van, keo dán","bộ/WC",600000,0,7],
["nct","Nhân công phần thô (móng, khung, xây, mái)","m² quy đổi",700000,0,8],["nch","Nhân công hoàn thiện (tô, lát, sơn, điện nước)","m² sàn",550000,0,8],["khac","Vận chuyển, điện nước thi công, phát sinh","%",5,0,8],
/* ---- bổ sung ---- */
["aac","Gạch nhẹ AAC 10×20×60","viên",14000,0,0],["keoaac","Keo xây gạch AAC","bao 25kg",110000,0,0],
["tonxop","Tôn xốp cách nhiệt PU","m²",190000,0,3],
["opmt","Gạch, đá ốp mặt tiền","m²",280000,"g",4],
["cpgo","Cửa phòng gỗ công nghiệp","bộ",3200000,"c",5],["cpnhua","Cửa phòng nhựa composite","bộ",1600000,"c",5],["cpnhom","Cửa phòng nhôm kính","bộ",2200000,"c",5],["vach","Vách kính khung nhôm","m²",1300000,"c",5],["lancan","Lan can sắt, inox","m",600000,0,5],
["ml","Ống đồng, dây, ống thoát cho 1 máy lạnh","máy",800000,0,6],
["nong","Bình nước nóng","cái",2800000,"v",7],["bon15","Bồn nước inox 1500L","cái",4800000,0,7],["bonnhua","Bồn nước nhựa 1000L","cái",2600000,0,7],["bom","Máy bơm nước, phụ kiện","bộ",2200000,0,7],["locphen","Hệ thống lọc nước phèn","bộ",4500000,0,7],["bephot","Bể tự hoại composite 2m³","cái",6500000,0,7],
["ncthau","Nhân công nhà thầu cao hơn thợ khoán","%",25,0,8],["lnthau","Quản lý, lợi nhuận nhà thầu","%",12,0,8],
["sanbt","Sân bê tông dày 8cm (vật tư + công)","m²",250000,0,9],["sangach","Sân lát gạch (vật tư + công)","m²",340000,0,9],["b40","Hàng rào lưới B40 + khung (vật tư + công)","m²",150000,0,9],["ratsat","Hàng rào sắt hộp (vật tư + công)","m²",700000,0,9],["congsat","Cổng sắt (vật tư + công)","m²",1200000,0,9],["gieng","Giếng khoan (trọn gói)","cái",9000000,0,9],
["tkmau","Bản vẽ mẫu","gói",3000000,0,10],["tkrieng","Thiết kế bản vẽ riêng","m² sàn",100000,0,10],["phep","Hồ sơ, xin phép xây dựng","gói",5000000,0,10]
];
const P = {};
LIST.forEach((r, i) => { P[r[0]] = { n: r[1], u: r[2], p: r[3], m: r[4], g: r[5], i }; });

const KGM = { 6: .222, 8: .395, 10: .617, 12: .888, 14: 1.208, 16: 1.578, 18: 1.998 };

/* ================= LÀM SẠCH DỮ LIỆU ================= */
const LIM = {
  W: [3, 20, 5], L: [4, 40, 16], hien: [0, 5, 1.5], H: [2.7, 5, 3.6], nen: [0, 2, .45], pk: [0, 3, 1], pn: [0, 10, 2], pb: [0, 2, 1], pt: [0, 2, 0], wc: [0, 6, 1], hh: [0, 15, 5],
  Lw: [.5, 15, 2], Ll: [.5, 30, 4], hienS: [0, 5, 0], gacPct: [20, 60, 40], bc: [0, 30, 0], pa: [0, 2, 0], kho: [0, 3, 0],
  nSo: [0, 30, 0], nDi: [0, 15, 0], cuaSau: [0, 3, 1], vach: [0, 30, 0], tn: [0, 100, 0], doc: [0, 45, 0], ove: [0, 2, 0], opMt: [0, 60, 0],
  lotD: [4, 20, 8], sanD: [8, 25, 10], sanA: [100, 300, 150], nml: [0, 6, 0], nong: [0, 4, 0], san: [0, 300, 0], rao: [0, 200, 0], raoH: [.5, 3, 1.8], congW: [0, 8, 0], gs: [0, 10, 0], dp: [0, 30, 0]
};
const INT = ["pk", "pn", "pb", "pt", "wc", "pa", "kho", "nSo", "nDi", "cuaSau", "nml", "nong"];
const ENUM = {
  tang: ["1", "1.5", "2"], kieu: ["ong", "thai", "nhat", "hop", "bang"], mai: ["ton", "ngoi", "btngoi", "bt"],
  mong: ["auto", "don", "cu", "bang", "coc"], dat: ["tot", "yeu", "rat"], tuong: ["10", "20"], gach: ["g60", "g80", "g50"],
  tran: ["tc", "pvc", "no"], son: ["ba", "son", "no"], cua: ["nhom", "sat", "go"], cuaC: ["2", "4"], muc: ["0.85", "1", "1.35"], kc: ["khung", "tuong"], mac: ["200", "250"],
  dang: ["cn", "L"], soK: ["auto", "s", "m", "l"], cuaP: ["auto", "go", "nhua", "nhom"], xay: ["ong", "aac"], tonLoai: ["tl", "xop"],
  opWC: ["1.2", "1.8", "2.4"], opBep: ["auto", "0", "0.6", "1.2"],
  mucG: ["auto", "0.85", "1", "1.35"], mucS: ["auto", "0.85", "1", "1.35"], mucC: ["auto", "0.85", "1", "1.35"], mucV: ["auto", "0.85", "1", "1.35"], mucD: ["auto", "0.85", "1", "1.35"],
  diemD: ["0.8", "1", "1.3"], bon: ["inox1", "inox15", "nhua1", "no"], bom: ["0", "1"], loc: ["0", "1"], phot: ["gach", "nhua"], gieng: ["0", "1"],
  usePlan: ["0", "1"], nenK: ["cat", "bt"], sanPhi: ["6", "8", "10"], sanLop: ["1", "2"], sanL: ["bt", "gach"], raoL: ["gach", "b40", "sat"], tk: ["0", "mau", "rieng"], phep: ["0", "1"], tt: ["tho", "thau"]
};
const ENUM_DEF = { tang: "1", kieu: "ong", mai: "ton", mong: "auto", dat: "tot", tuong: "10", gach: "g60", tran: "tc", son: "ba", cua: "nhom", cuaC: "4", muc: "1", kc: "khung", mac: "200",
  dang: "cn", soK: "auto", cuaP: "auto", xay: "ong", tonLoai: "tl", opWC: "2.4", opBep: "auto", mucG: "auto", mucS: "auto", mucC: "auto", mucV: "auto", mucD: "auto",
  diemD: "1", bon: "inox1", bom: "0", loc: "0", phot: "gach", gieng: "0", usePlan: "0", nenK: "cat", sanPhi: "6", sanLop: "2", sanL: "bt", raoL: "gach", tk: "0", phep: "0", tt: "tho" };
const MAI_OK = { ong: ["ton", "ngoi", "btngoi"], thai: ["ngoi", "ton", "btngoi"], nhat: ["ngoi", "ton", "btngoi"], hop: ["ton", "bt"], bang: ["bt"] };


/* ================= BẢN VẼ MẶT BẰNG =================
   Dữ liệu bản vẽ (đơn vị cm, tường chỉ nằm ngang hoặc thẳng đứng):
   w: [[x1,y1,x2,y2,dày 10|20]], d: [[loại,x,y,rộng,cao]], r: [[loại phòng,x,y]]
   Loại cửa: cc cửa chính, cp cửa phòng, cs cửa sổ, ch cửa hậu/phụ, wc cửa nhà vệ sinh */
const PL_KIND = ["cc", "cp", "cs", "ch", "wc"], PL_ROOM = ["pk", "pn", "pb", "pt", "wc", "pa", "kho", "hl"];
function planClean(raw) {
  const q5 = x => Math.round(Math.min(6000, Math.max(0, +x || 0)) / 5) * 5;
  const out = { w: [], d: [], r: [] };
  if (!raw || typeof raw !== "object") return out;
  const groups = {};
  (Array.isArray(raw.w) ? raw.w : []).slice(0, 600).forEach(s => {
    if (!Array.isArray(s)) return;
    let x1 = q5(s[0]), y1 = q5(s[1]), x2 = q5(s[2]), y2 = q5(s[3]);
    const t = +s[4] === 20 ? 20 : 10;
    if (x1 === x2 && y1 !== y2) { if (y1 > y2) [y1, y2] = [y2, y1]; }
    else if (y1 === y2 && x1 !== x2) { if (x1 > x2) [x1, x2] = [x2, x1]; }
    else return;
    if (x2 - x1 + y2 - y1 < 10) return;
    const h = y1 === y2, c = h ? y1 : x1, key = (h ? "h" : "v") + c;
    (groups[key] = groups[key] || { h, c, s: [] }).s.push([h ? x1 : y1, h ? x2 : y2, t]);
  });
  Object.keys(groups).forEach(key => {
    const gr = groups[key], pts = [...new Set(gr.s.flatMap(s => [s[0], s[1]]))].sort((m, n) => m - n), res = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1], cov = gr.s.filter(s => s[0] <= p && s[1] >= q);
      if (!cov.length) continue;
      const t = Math.max(...cov.map(s => s[2])), last = res[res.length - 1];
      if (last && last[1] === p && last[2] === t) last[1] = q; else res.push([p, q, t]);
    }
    res.forEach(([p, q, t]) => out.w.push(gr.h ? [p, gr.c, q, gr.c, t] : [gr.c, p, gr.c, q, t]));
  });
  const sz = x => Math.min(400, Math.max(40, Math.round((+x || 0) / 5) * 5));
  (Array.isArray(raw.d) ? raw.d : []).slice(0, 300).forEach(s => {
    if (Array.isArray(s) && PL_KIND.includes(s[0])) out.d.push([s[0], q5(s[1]), q5(s[2]), sz(s[3]), sz(s[4])]);
  });
  (Array.isArray(raw.r) ? raw.r : []).slice(0, 80).forEach(s => {
    if (Array.isArray(s) && PL_ROOM.includes(s[0])) out.r.push([s[0], q5(s[1]), q5(s[2])]);
  });
  return out;
}
const _plMemo = new Map();
function summarize(raw) {
  const key = JSON.stringify(raw || null);
  if (_plMemo.has(key)) return _plMemo.get(key);
  const r = _summ(raw);
  _plMemo.set(key, r); if (_plMemo.size > 8) _plMemo.delete(_plMemo.keys().next().value);
  return r;
}
function _summ(raw) {
  const p = planClean(raw);
  if (!p.w.length) return { ok: false, msg: "Chưa có tường nào.", p };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  p.w.forEach(([a, b, c, d, t]) => { x0 = Math.min(x0, a - t / 2); y0 = Math.min(y0, b - t / 2); x1 = Math.max(x1, c + t / 2); y1 = Math.max(y1, d + t / 2); });
  const ox = Math.floor((x0 - 100) / 5) * 5, oy = Math.floor((y0 - 100) / 5) * 5;
  const nx = Math.ceil((x1 + 100 - ox) / 5) + 1, ny = Math.ceil((y1 + 100 - oy) / 5) + 1, N = nx * ny;
  const g = new Uint8Array(N);   // 0 trống, 1 tường, 2 ngoài nhà
  p.w.forEach(([a, b, c, d, t]) => {
    const i0 = (a - t / 2 - ox) / 5, i1 = (c + t / 2 - ox) / 5, j0 = (b - t / 2 - oy) / 5, j1 = (d + t / 2 - oy) / 5;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) g[j * nx + i] = 1;
  });
  const stack = new Int32Array(N);
  const nbs = (c, cx, cy, out) => { let n = 0; if (cx > 0) out[n++] = c - 1; if (cx < nx - 1) out[n++] = c + 1; if (cy > 0) out[n++] = c - nx; if (cy < ny - 1) out[n++] = c + nx; return n; };
  const nb = new Int32Array(4);
  // 1. vùng ngoài nhà
  let sp = 0; g[0] = 2; stack[sp++] = 0;
  while (sp) {
    const c = stack[--sp], cx = c % nx, cy = (c - cx) / nx, n = nbs(c, cx, cy, nb);
    for (let k = 0; k < n; k++) { const m = nb[k]; if (g[m] === 0) { g[m] = 2; stack[sp++] = m; } }
  }
  // 2. các khoảng kín trong nhà
  const lab = new Int32Array(N), cnt = [0], per = [0]; let nl = 0;
  for (let s = 0; s < N; s++) {
    if (g[s] !== 0 || lab[s]) continue;
    const id = ++nl; cnt[id] = 0; per[id] = 0; sp = 0; lab[s] = id; stack[sp++] = s;
    while (sp) {
      const c = stack[--sp], cx = c % nx, cy = (c - cx) / nx, n = nbs(c, cx, cy, nb); cnt[id]++;
      for (let k = 0; k < n; k++) { const m = nb[k]; if (g[m] === 0) { if (!lab[m]) { lab[m] = id; stack[sp++] = m; } } else if (g[m] === 1) per[id]++; }
    }
  }
  // 3. cụm tường, cụm nào chạm khoảng kín mới là tường của nhà
  const wl = new Int32Array(N); let nw = 0;
  for (let s = 0; s < N; s++) {
    if (g[s] !== 1 || wl[s]) continue;
    const id = ++nw; sp = 0; wl[s] = id; stack[sp++] = s;
    while (sp) { const c = stack[--sp], cx = c % nx, cy = (c - cx) / nx, n = nbs(c, cx, cy, nb); for (let k = 0; k < n; k++) { const m = nb[k]; if (g[m] === 1 && !wl[m]) { wl[m] = id; stack[sp++] = m; } } }
  }
  const compIn = new Uint8Array(nw + 1);
  let Ain = 0, fx0 = 1e9, fy0 = 1e9, fx1 = -1, fy1 = -1;
  for (let c = 0; c < N; c++) if (g[c] === 0 && lab[c]) { Ain++; const cx = c % nx, cy = (c - cx) / nx, n = nbs(c, cx, cy, nb); for (let k = 0; k < n; k++) if (g[nb[k]] === 1) compIn[wl[nb[k]]] = 1; }
  if (!Ain) return { ok: false, msg: "Tường chưa khép kín thành phòng. Kiểm tra các góc nhà xem có chỗ hở không.", p };
  let foot = 0;
  for (let c = 0; c < N; c++) if ((g[c] === 0 && lab[c]) || (g[c] === 1 && compIn[wl[c]])) { foot++; const cx = c % nx, cy = (c - cx) / nx; if (cx < fx0) fx0 = cx; if (cx > fx1) fx1 = cx; if (cy < fy0) fy0 = cy; if (cy > fy1) fy1 = cy; }
  const cellAt = (x, y) => { const i = Math.floor((x - ox) / 5), j = Math.floor((y - oy) / 5); return i < 0 || j < 0 || i >= nx || j >= ny ? 2 : g[j * nx + i]; };
  const wlAt = (x, y) => { const i = Math.floor((x - ox) / 5), j = Math.floor((y - oy) / 5); return i < 0 || j < 0 || i >= nx || j >= ny ? 0 : wl[j * nx + i]; };
  // 4. chiều dài tường: ngoài, trong, theo độ dày
  const L = { e10: 0, e20: 0, i10: 0, i20: 0 }; let stray = 0, dangling = 0;
  const onWall = (px, py, self) => p.w.some((w, j) => j !== self && (w[1] === w[3]
    ? py >= w[1] - w[4] / 2 - 5 && py <= w[1] + w[4] / 2 + 5 && px >= w[0] - 5 && px <= w[2] + 5
    : px >= w[0] - w[4] / 2 - 5 && px <= w[0] + w[4] / 2 + 5 && py >= w[1] - 5 && py <= w[3] + 5));
  p.w.forEach(([a, b, c, d, t], wi) => {
    const h = b === d, len = (c - a) + (d - b);
    if (!compIn[wlAt((a + c) / 2, (b + d) / 2)]) { stray++; return; }
    if (!onWall(a, b, wi)) dangling++;
    if (!onWall(c, d, wi)) dangling++;
    const n = Math.max(1, Math.round(len / 25)), off = t / 2 + 3; let e = 0;
    for (let k = 0; k < n; k++) {
      const pos = (h ? a : b) + (k + .5) * len / n;
      const s1 = h ? cellAt(pos, b - off) : cellAt(a - off, pos), s2 = h ? cellAt(pos, b + off) : cellAt(a + off, pos);
      if (s1 === 2 || s2 === 2) e++;
    }
    const fe = e / n, m = len / 100;
    L["e" + t] += m * fe; L["i" + t] += m * (1 - fe);
  });
  // 5. cửa
  const d = {}; PL_KIND.forEach(k => d[k] = { n: 0, a: 0, w: 0 });
  let openA = 0, lint = 0;
  p.d.forEach(([k, , , w, h]) => { const ar = w * h / 1e4; d[k].n++; d[k].a += ar; d[k].w += w / 100; openA += ar; lint += w / 100 + .4; });
  // 6. phòng
  const rm = {}; PL_ROOM.forEach(k => rm[k] = { n: 0, a: 0, p: 0 });
  const seen = {}, rooms = [];
  p.r.forEach(([t, x, y], i) => {
    const ci = (() => { const ii = Math.floor((x - ox) / 5), jj = Math.floor((y - oy) / 5); return ii < 0 || jj < 0 || ii >= nx || jj >= ny ? -1 : jj * nx + ii; })();
    const id = ci >= 0 && g[ci] === 0 ? lab[ci] : 0;
    if (!id) { rooms.push({ t, x, y, ok: false, msg: ci >= 0 && g[ci] === 1 ? "Chạm vào tường, hãy chạm vào giữa phòng." : "Chỗ này chưa phải phòng kín: tường còn hở hoặc đang ở ngoài nhà." }); return; }
    if (seen[id] != null) { rooms.push({ t, x, y, ok: true, dup: seen[id] }); return; }
    seen[id] = i;
    const ar = cnt[id] * .0025, pr = per[id] * .05;
    rm[t].n++; rm[t].a += ar; rm[t].p += pr;
    rooms.push({ t, x, y, ok: true, a: ar, p: pr });
  });
  let un = 0, ua = 0;
  for (let id = 1; id <= nl; id++) if (seen[id] == null && cnt[id] * .0025 >= 1.5) { un++; ua += cnt[id] * .0025; }
  return { ok: true, p, foot: foot * .0025, Ain: Ain * .0025, bw: (fx1 - fx0 + 1) * 5, bl: (fy1 - fy0 + 1) * 5,
    ext10: L.e10, ext20: L.e20, int10: L.i10, int20: L.i20, gm: L.e10 + L.e20 + L.i20, d, openA, lint, nS: d.cs.n, nDi: d.cp.n,
    rm, rooms, unmarked: { n: un, a: ua }, stray, dangling };
}

function sanitize(raw) {
  raw = raw || {};
  const v = {}, fixed = [];
  for (const k in LIM) {
    const [a, b, d] = LIM[k];
    let n = parseFloat(raw[k]);
    if (!isFinite(n)) n = d;
    let c = Math.min(b, Math.max(a, n));
    if (INT.includes(k)) c = Math.round(c);
    if (isFinite(parseFloat(raw[k])) && c !== parseFloat(raw[k])) fixed.push(k);
    v[k] = c;
  }
  for (const k in ENUM) {
    const s = String(raw[k] == null ? ENUM_DEF[k] : raw[k]);
    v[k] = ENUM[k].includes(s) ? s : ENUM_DEF[k];
  }
  if (!MAI_OK[v.kieu].includes(v.mai)) v.mai = MAI_OK[v.kieu][0];
  v.pl = null; v.planMsg = "";
  if (v.usePlan === "1") {
    const s = summarize(raw.plan);
    if (s.ok) {
      v.pl = s;
      v.W = Math.min(LIM.W[1], Math.max(LIM.W[0], Math.round(s.bw / 10) / 10));
      v.L = Math.min(LIM.L[1], Math.max(LIM.L[0], Math.round(s.bl / 10) / 10));
    } else v.planMsg = s.msg;
  }
  v.ov = {};
  if (raw.ov) for (const k in raw.ov) { const n = parseFloat(raw.ov[k]); if (isFinite(n) && n > 0) v.ov[k] = n; }
  v.fixed = fixed;
  return v;
}

function pickMong(v) {
  if (v.mong !== "auto") return v.mong;
  const t = +v.tang;
  if (v.dat === "tot") return "don";
  if (v.dat === "yeu") return t >= 1.5 ? "bang" : "cu";
  return "coc";
}

/* Mặt bằng chữ L: phần khuyết ở góc sau, giới hạn để không lớn hơn nhà */
function shape(v) {
  const W = v.W, L = v.L;
  if (v.pl) { const fr = Math.min(1, v.pl.foot / (W * L)); return { cutW: 0, cutL: 0, cut: Math.max(0, W * L - v.pl.foot), fr: fr > .97 ? 1 : fr, clipped: false }; }
  if (v.dang !== "L") return { cutW: 0, cutL: 0, cut: 0, fr: 1, clipped: false };
  const cutW = Math.min(v.Lw, W - 2), cutL = Math.min(v.Ll, L - 2);
  return { cutW, cutL, cut: cutW * cutL, fr: 1 - cutW * cutL / (W * L), clipped: v.Lw > W - 2 || v.Ll > L - 2 };
}

/* ================= HÌNH HỌC, TẢI TRỌNG, KÍCH THƯỚC SƠ BỘ ================= */
function geom(v, noOv) {
  const ov = noOv ? {} : (v.ov || {});
  const pick = (k, a) => (ov[k] > 0 ? +ov[k] : a);
  const W = v.W, L = v.L, hien = v.hien, hienS = v.hienS, tang = +v.tang, tl = v.kc === "tuong";
  const mong = pickMong(v);
  const sh = shape(v);
  const stepX = pick("nx", W <= 5.5 ? W : 4), stepY = pick("ny", 4);
  const nx = Math.max(2, Math.ceil(W / stepX - .01) + 1), ny = Math.max(2, Math.ceil(L / stepY - .01) + 1);
  const aX = W / (nx - 1), aY = L / (ny - 1);
  const nCol = (sh.fr < 1 ? Math.max(4, Math.round(nx * ny * sh.fr) + 1) : nx * ny) + (hien > 0 ? nx : 0) + (hienS > 0 ? nx : 0);
  const gmF = nx * L + ny * W, perim = 2 * (W + L);
  const gm = v.pl ? v.pl.gm : sh.fr < 1 ? perim + (gmF - perim) * sh.fr : gmF;
  const grid = gm + (hien > 0 ? W + nx * hien : 0) + (hienS > 0 ? W + nx * hienS : 0);

  // Tải trọng sơ bộ (T/m² mặt bằng, đã gồm tường, nền, mái, hoạt tải)
  const roofW = { ton: .15, ngoi: .45, btngoi: .85, bt: .75 }[v.mai];
  const q = .55 + roofW + (tang === 2 ? 1.15 : tang === 1.5 ? .5 : 0);
  const tribX = nx > 2 ? aX : aX / 2, tribY = ny > 2 ? aY : aY / 2;
  const N = q * tribX * tribY * 1.1;
  const QA = { tot: { don: 12, cu: 12, bang: 12, coc: 12 }, yeu: { don: 6, cu: 9, bang: 6, coc: 6 }, rat: { don: 3, cu: 6, bang: 3, coc: 3 } };
  const qa = QA[v.dat][mong];

  const sau = pick("sau", mong === "don" || mong === "cu" ? 1.2 : 1.0);
  const B = pick("mb", Math.min(2.2, Math.max(.8, Math.ceil(Math.sqrt(1.1 * N / qa) * 10 - 1e-9) / 10)));
  const Pl = q * Math.min(W, 6) / 2 + .7;
  const bbMin = v.dat === "tot" ? .6 : v.dat === "yeu" ? .8 : 1;
  const bb = pick("mb", Math.min(1.8, Math.max(bbMin, Math.ceil(1.1 * Pl / qa * 10 - 1e-9) / 10)));
  const cocN = Math.round(pick("cocN", Math.max(2, Math.ceil(1.1 * N / 25))));
  const cocL = pick("cocL", v.dat === "rat" ? 12 : v.dat === "yeu" ? 9 : 6);
  const capW = cocN <= 2 ? .6 : 1.2, capB = cocN <= 4 ? 1.2 : cocN <= 6 ? 1.8 : 2.4;

  const sizeRef = mong === "bang" ? bb : mong === "coc" ? 1.2 : B;
  const mh = pick("mh", mong === "bang" ? (bb <= 1 ? .2 : .25) : mong === "coc" ? .5 : (B <= 1.2 ? .25 : B <= 1.7 ? .3 : .35));
  const mphi = Math.round(pick("mphi", mong === "coc" ? 12 : sizeRef <= 1.2 ? 10 : sizeRef <= 1.7 ? 12 : 14));
  const ma = pick("ma", 150);

  const Rb = v.mac === "250" ? 1150 : 850;
  const Ac = 1.15 * N / (.65 * Rb);
  const cb = pick("cb", 200);
  const ch = pick("ch", Math.min(400, Math.max(200, Math.ceil(Ac / (cb / 1000) * 1000 / 50) * 50)));
  const cphi = Math.round(pick("cphi", tl && tang === 1 ? 10 : tang === 2 ? (ch >= 300 ? 18 : 16) : tang === 1.5 ? 14 : 12));
  const cn = Math.round(pick("cn", ch >= 350 ? 6 : 4));
  const cd = Math.round(pick("cd", 6)), cs = pick("cs", 150);
  const kb = pick("kb", 200), kh = pick("kh", tl ? 200 : (Math.max(aX, aY) > 4.5 ? 350 : 300));
  const kn = Math.round(pick("kn", 4)), kphi = Math.round(pick("kphi", tang === 2 ? 14 : 12)), kd = Math.round(pick("kd", 6)), ks = pick("ks", 150);
  const rb = pick("rb", tl ? 100 : 200), rh = pick("rh", 200), rn = Math.round(pick("rn", 4)), rphi = Math.round(pick("rphi", tl ? 10 : 12)), rd = Math.round(pick("rd", 6)), rs = pick("rs", 200);
  const span = Math.max(aX, aY);
  const fb = pick("fb", 200), fh = pick("fh", Math.min(500, Math.max(300, Math.ceil(span * 1000 / 12 / 50) * 50)));
  const fn = Math.round(pick("fn", 4)), fphi = Math.round(pick("fphi", span <= 3.5 ? 14 : 16));
  const st = pick("st", span <= 3.5 ? 100 : 120), sphi = Math.round(pick("sphi", 8)), sa = pick("sa", 150);

  return { mong, nx: stepX, ny: stepY, nxN: nx, nyN: ny, aX, aY, nCol, grid, gm, q, N, qa, sau, B, bb, mb: mong === "bang" ? bb : B, Pl, cocN, cocL, capW, capB, mh, mphi, ma, Ac,
    cb, ch, cn, cphi, cd, cs, kb, kh, kn, kphi, kd, ks, rb, rh, rn, rphi, rd, rs, fb, fh, fn, fphi, st, sphi, sa, span, tl, shape: sh };
}

/* ================= TÍNH KHỐI LƯỢNG VÀ TIỀN ================= */
const SEC = [["mong", "Móng và nền"], ["kc", "Khung kết cấu, sàn"], ["xay", "Xây, tô"], ["mai", "Mái"], ["ht", "Hoàn thiện: gạch, sơn, la phông"], ["cua", "Cửa, lan can"], ["dien", "Điện"], ["nuoc", "Nước và thiết bị vệ sinh"], ["ngoai", "Ngoài nhà"], ["cong", "Nhân công, chi phí khác"]];
const COARSE = ["cv", "cx", "cl", "d12", "d46", "dao"];
const STEEL_KEYS = ["t6", "t8", "t10", "t12", "t14", "t16", "t18"];

function calc(v, opt) {
  opt = opt || {};
  const price = opt.price || (k => P[k].p);
  const hs = Object.assign({ thep: 1, bt: 1, xay: 1, nc: 1 }, opt.heso || {});
  const G = geom(v), sh = G.shape;
  const W = v.W, L = v.L, Hh = v.H, hien = v.hien, hienS = v.hienS, tang = +v.tang, wc = v.wc;
  const pl = v.pl;
  const A = pl ? pl.foot : W * L - sh.cut, Ah = W * (hien + hienS);
  const up = tang === 2 ? A : tang === 1.5 ? A * v.gacPct / 100 : 0, floors = tang === 2 ? 2 : 1;
  const roofBT = v.mai === "bt" || v.mai === "btngoi";
  const items = {}; SEC.forEach(s => items[s[0]] = {});
  const comps = {}; const compOrder = [];
  const comp = (name, sec) => { if (!comps[name]) { comps[name] = { name, sec, bt: 0, cf: 0, steel: {} }; compOrder.push(name); } return comps[name]; };
  const add = (s, k, q) => { if (q > 0 && isFinite(q)) items[s][k] = (items[s][k] || 0) + q; };
  const MIX = v.mac === "250" ? [360, .46, .87] : [300, .48, .89];
  const conc = (c, m3) => { m3 *= hs.bt; c.bt += m3; add(c.sec, "xm", m3 * MIX[0] / 50); add(c.sec, "cv", m3 * MIX[1]); add(c.sec, "d12", m3 * MIX[2]); };
  const lot = (s, m3) => { add(s, "xm", m3 * 200 / 50); add(s, "cv", m3 * .53); add(s, "d46", m3 * .94); };
  const vua = (s, m3) => { m3 *= hs.xay; add(s, "xm", m3 * 300 / 50); add(s, "cx", m3 * 1.12); };
  const rebar = (c, phi, m) => { if (!(m > 0)) return; const kg = m * KGM[phi] * (1 + v.hh / 100) * hs.thep; c.steel[phi] = (c.steel[phi] || 0) + kg; };
  const formw = (c, m2) => { c.cf += m2; };
  const member = (c, len, b, h, n, phi, d, sp, pcs, ext) => {
    const bm = b / 1000, hm = h / 1000;
    conc(c, len * bm * hm);
    rebar(c, phi, n * (len * (1 + 40 * phi / 1000 / 11.7) + pcs * ext));
    rebar(c, d, Math.ceil(len / (sp / 1000) * 1.1) * 2 * (bm + hm));
    formw(c, len * (bm + 2 * hm));
  };

  /* ---- Móng ---- */
  const cM = comp("Móng", "mong");
  if (G.mong === "bang") {
    const hb = G.mh;
    conc(cM, G.grid * G.bb * hb * .95);
    formw(cM, G.grid * 2 * hb);
    rebar(cM, G.mphi, Math.ceil(G.grid / (G.ma / 1000)) * (G.bb + .1));
    rebar(cM, 8, G.grid * (Math.ceil(G.bb / .25) + 1));
    lot("mong", G.grid * (G.bb + .2) * .1);
    add("mong", "dao", G.grid * (G.bb + .3) * G.sau);
    member(comp("Dầm móng", "mong"), G.grid, 200, Math.round(Math.max(.15, .4 - hb) * 1000), 4, 14, 6, 150, Math.round(G.grid / 4), .5);
  } else {
    let Bx = G.B, By = G.B, h = G.mh;
    if (G.mong === "coc") { Bx = G.capB; By = G.capW; }
    conc(cM, G.nCol * Bx * By * h * (G.mong === "coc" ? 1 : .9));
    formw(cM, G.nCol * 2 * (Bx + By) * h);
    const s = G.ma / 1000;
    rebar(cM, G.mphi, G.nCol * ((Math.floor((By - .1) / s + 1e-9) + 1) * (Bx + .1) + (Math.floor((Bx - .1) / s + 1e-9) + 1) * (By + .1)));
    lot("mong", G.nCol * (Bx + .2) * (By + .2) * .1);
    add("mong", "dao", G.nCol * (Bx + .4) * (By + .4) * G.sau + G.grid * .09);
    if (G.mong === "cu") add("mong", "cu", G.nCol * Bx * By * 25);
    if (G.mong === "coc") { const m = G.nCol * G.cocN * G.cocL; add("mong", "coc", m); add("mong", "epcoc", m); }
    member(comp("Đà kiềng", "mong"), G.grid, G.kb, G.kh, G.kn, G.kphi, G.kd, G.ks, Math.round(G.grid / 4), .5);
  }
  if (v.nenK === "bt") {
    // Sàn bê tông cốt thép trên nền cát đầm: cát chỉ đắp phần cao còn lại dưới sàn
    const fa = A + Ah, cS = comp("Sàn nền tầng trệt", "mong");
    add("mong", "cl", fa * Math.max(0, v.nen - v.sanD / 100) * 1.2);
    conc(cS, fa * v.sanD / 100);
    rebar(cS, +v.sanPhi, fa * 2 / (v.sanA / 1000) * (+v.sanLop) * 1.15);
    formw(cS, 2 * (W + L + hien + hienS) * v.sanD / 100);
  } else {
    add("mong", "cl", (A + Ah) * v.nen * 1.2);
    lot("mong", (A + Ah) * v.lotD / 100);
  }
  add("mong", "gt", W * v.nen * 150);
  if (wc) {
    if (v.phot === "nhua") add("nuoc", "bephot", 1);
    else {
      const cT = comp("Hầm tự hoại", "mong");
      conc(cT, .6); rebar(cT, 8, 60); vua("mong", .7); add("mong", "gt", 1100); add("mong", "dao", 8);
    }
  }

  /* ---- Khung ---- */
  const below = Math.max(.3, G.sau - G.mh + v.nen);
  member(comp("Cột", "kc"), G.nCol * (below + Hh * floors), G.cb, G.ch, G.cn, G.cphi, G.cd, G.cs, G.nCol, .8);
  const oh = v.ove > 0 ? v.ove : (v.kieu === "thai" ? .8 : v.kieu === "nhat" ? .7 : v.kieu === "hop" ? 0 : .3);
  const plan = (W + 2 * oh) * (L + hien + hienS + 2 * oh) - sh.cut;
  const slabOf = (nameBeam, nameSlab, area, beamLen) => {
    const cB = comp(nameBeam, "kc"), cS = comp(nameSlab, "kc");
    member(cB, beamLen, G.fb, G.fh, G.fn, G.fphi, 6, 150, Math.max(1, Math.round(beamLen / 4)), .5);
    conc(cS, area * G.st / 1000);
    rebar(cS, G.sphi, area * 2 / (G.sa / 1000) * 1.3);
    formw(cS, area);
  };
  if (!roofBT) member(comp("Giằng mái", "kc"), G.grid, G.rb, G.rh, G.rn, G.rphi, G.rd, G.rs, Math.round(G.grid / 4), .5);
  if (up > 0) slabOf("Dầm sàn tầng", "Sàn tầng", up, G.gm * (tang === 2 ? 1 : v.gacPct / 100));
  if (roofBT) {
    const area = v.mai === "bt" ? A + Ah : plan;
    const extra = v.mai === "bt" ? (hien > 0 ? W + G.nxN * hien : 0) + (hienS > 0 ? W + G.nxN * hienS : 0) : 0;
    slabOf("Dầm mái", "Sàn mái", area, (G.gm + extra) * (v.mai === "bt" ? 1 : .8));
  }
  if (tang >= 1.5) {
    const cL = comp("Cầu thang", "kc"), big = tang === 2;
    conc(cL, big ? 1.4 : .8); rebar(cL, 10, big ? 190 : 110); rebar(cL, 14, big ? 60 : 30); add("kc", "gt", big ? 500 : 300);
  }
  let bcArea = 0;
  if (tang === 2 && v.bc > 0) {
    bcArea = v.bc;
    const cBc = comp("Ban công", "kc"), bw = v.bc / 1.2;
    conc(cBc, v.bc * .1); rebar(cBc, 8, v.bc * 2 / .15 * 1.3); formw(cBc, v.bc);
    member(comp("Dầm ban công", "kc"), bw + 2.4, 200, 300, 4, 12, 6, 150, 3, .5);
    add("cua", "lancan", bw + 2.4);
  }

  /* ---- Cửa ---- */
  const cs = v.pk * 2 + v.pn + v.pb + v.pt + v.pa + v.kho;
  const dPhong = v.pn + v.pt + v.kho;
  const nSo = pl ? pl.nS : v.nSo > 0 ? v.nSo : cs, nDi = pl ? pl.nDi : v.nDi > 0 ? v.nDi : dPhong;
  const aSo1 = { auto: 1.68, s: 1.08, m: 1.68, l: 2.56 }[v.soK];
  const aMain = pl ? pl.d.cc.a : (v.cuaC === "4" ? Math.min(W * .55, 2.4) : 1.4) * 2.7;
  const aRoom = pl ? pl.d.cp.a : nDi * 1.98, aBack = pl ? pl.d.ch.a : v.cuaSau * 1.98, aS = pl ? pl.d.cs.a : nSo * aSo1;
  const nWcD = pl && pl.d.wc.n ? pl.d.wc.n : wc;
  const openA = pl ? pl.openA + v.vach : aMain + nDi * 1.98 + aBack + aS + wc * 1.47 + v.vach;
  const cuaK = v.cua === "go" ? "go_" : v.cua;
  add("cua", cuaK, aMain + aBack + aS + (v.cuaP === "auto" ? aRoom : 0));
  if (v.cuaP !== "auto") add("cua", { go: "cpgo", nhua: "cpnhua", nhom: "cpnhom" }[v.cuaP], nDi);
  add("cua", "cwc", nWcD); add("cua", "khungbv", aS); add("cua", "vach", v.vach);
  const cLt = comp("Lanh tô cửa", "kc");
  { const len = pl ? pl.lint : (nSo + nDi + v.cuaSau + 1 + wc) * 1.8; conc(cLt, len * .1 * .1); rebar(cLt, 10, len * 2); rebar(cLt, 6, len * 1.5); }

  /* ---- Xây, tô ---- */
  const Ht = Hh * floors, peri = 2 * (W + L);
  const innerAuto = (v.pn * 5.5 + wc * 3.5 + v.pt * 3 + v.pb * W * .5 + v.pa * 3 + v.kho * 3.5) * Hh;
  const inner = pl ? (pl.int10 + pl.int20) * Ht : v.tn > 0 ? v.tn * Hh : innerAuto;
  const deg = { ong: 10, thai: 35, nhat: 25, hop: 6, bang: 0 }[v.kieu];
  const degUse = v.doc > 0 ? Math.min(45, Math.max(3, v.doc)) : (v.mai === "ton" ? deg : Math.max(deg, 25));
  const ang = degUse * Math.PI / 180;
  const gable = roofBT ? 0 : v.kieu === "ong" ? W * (W / 2 * Math.tan(ang)) : v.kieu === "nhat" ? W * (W / 2 * Math.tan(ang)) * .4 : 0;
  const para = v.kieu === "hop" ? (2 * L + W) * .8 + W * 1.2 : v.mai === "bt" ? peri * .6 : 0;
  const ext = Math.max(0, (pl ? (pl.ext10 + pl.ext20) * Ht : peri * Ht) + gable + para - openA * .7);
  const inn = Math.max(0, inner - openA * .3);
  let w20 = v.tuong === "20" ? ext : 0, w10 = (v.tuong === "20" ? 0 : ext) + inn;
  if (pl) {
    const te = pl.ext10 + pl.ext20, ti = pl.int10 + pl.int20, re = te > 0 ? pl.ext20 / te : 0, ri = ti > 0 ? pl.int20 / ti : 0;
    w20 = ext * re + inn * ri; w10 = ext * (1 - re) + inn * (1 - ri);
  }
  if (v.xay === "aac") {
    add("xay", "aac", (w10 * 8.33 + w20 * 16.67) * 1.03 * hs.xay);
    add("xay", "keoaac", (w10 * .2 + w20 * .4) * hs.xay);
  } else {
    add("xay", "go", (w10 * 58 + w20 * 116) * 1.03 * hs.xay);
    vua("xay", w10 * .017 + w20 * .045);
  }
  const trIn = ext - gable - para + 2 * inn, trOut = ext + para, trBT = up + (v.mai === "bt" ? A + Ah : 0);
  vua("xay", (Math.max(0, trIn) + trOut + trBT + G.nCol * Hh * .3) * .017);

  /* ---- Mái ---- */
  if (v.mai === "bt") { add("mai", "ct", (A + Ah) * 1.5); vua("mai", (A + Ah) * .03); }
  else {
    const S = plan / Math.cos(ang) * (v.kieu === "thai" ? 1.1 : 1);
    const ridge = (L + hien + hienS) * (v.kieu === "thai" || v.kieu === "nhat" ? 1.6 : 1);
    if (v.mai === "ton") {
      add("mai", v.tonLoai === "xop" ? "tonxop" : "ton", S * 1.08); add("mai", "xg", S / 1.1 * 1.08 / 6);
      add("mai", "keo", (G.nyN * W / Math.cos(ang) * (G.tl ? .6 : 1.1)) / 6);
      add("mai", "vit", S * 5); add("mai", "pk", ridge + 2 * W + (v.kieu === "hop" ? L : 0));
    } else {
      add("mai", "ngoi", S * 10 * 1.05); add("mai", "noc", ridge * 3.3); add("mai", "pk", W * 2);
      if (v.mai === "ngoi") { add("mai", "keo", S * .6 / 6); add("mai", "xg", S * 1.4 / 6); add("mai", "lito", S * 3.2 * 1.05 / 6); add("mai", "vit", S * 14); }
      else { vua("mai", S * .025); add("mai", "ct", S * 1.2); }
    }
  }

  /* ---- Hoàn thiện ---- */
  const floorA = A + Ah + up + bcArea;
  const tileA = pl ? pl.Ain + Ah + (tang === 2 ? pl.Ain : up) + bcArea : floorA;
  const hasWcR = pl && pl.rm.wc.n > 0;
  const wcF = hasWcR ? pl.rm.wc.a : wc * 3.5;
  const wcW = hasWcR ? Math.max(0, pl.rm.wc.p * (+v.opWC) - pl.d.wc.w * Math.min(+v.opWC, 2.1)) : wc * (7.4 * (+v.opWC) - 1.5);
  const bep = v.opBep === "auto" ? v.pb * 4 : v.pb * 3 * (+v.opBep);
  add("ht", v.gach, Math.max(0, tileA - wcF) * 1.07); add("ht", "gwn", wcF * 1.07); add("ht", "gop", (wcW + bep) * 1.07);
  add("ht", "opmt", v.opMt * 1.07);
  vua("ht", tileA * .03); add("ht", "xm", tileA * 1.5 / 50);
  add("ht", "keog", (wcW + bep + v.opMt) * 5 / 25); add("ht", "ron", (tileA + wcW) * .2); add("ht", "ct", wcF * 3);
  if (v.son !== "no") {
    const si = Math.max(0, trIn - wcW) + trBT, so = Math.max(0, trOut - v.opMt);
    if (v.son === "ba") add("ht", "bot", (si + so) * 1.2 / 40);
    add("ht", "lot", (si + so) / 10 / 18); add("ht", "snt", si / 5 / 18); add("ht", "sng", so / 5 / 18);
  }
  const tranA = v.tran === "no" || roofBT ? 0 : pl ? Math.max(0, pl.Ain - (tang === 2 ? pl.Ain : up)) : A - up;
  if (tranA > 0) add("ht", v.tran, tranA * 1.05);

  /* ---- Điện ---- */
  const f = +v.diemD, rn_ = x => Math.max(0, Math.round(x * f));
  const nDen = rn_(v.pk * 6 + v.pn * 2 + v.pb * 3 + v.pt * 2 + wc + v.pa * 3 + v.kho + (hien > 0 ? 3 : 1));
  const nOc = rn_(v.pk * 4 + v.pn * 3 + v.pb * 4 + v.pt * 2 + v.pa * 3 + v.kho) + v.nml;
  const nCta = rn_(v.pk * 3 + v.pn * 2 + v.pb * 2 + v.pt + wc * 2 + v.pa * 2 + v.kho + 2);
  add("dien", "den", nDen); add("dien", "oc", nOc); add("dien", "cta", nCta); add("dien", "mat", nOc + Math.ceil(nCta / 2));
  add("dien", "quat", v.pk * 2 + v.pn + v.pb + v.pa);
  add("dien", "cb", 2 + v.pn + v.pb + (wc ? 1 : 0) + v.nml + v.nong); add("dien", "tu", 1);
  const fa = A + up;
  add("dien", "d15", fa * 2.2 * f / 100); add("dien", "d25", (fa * 1.8 * f + v.nml * 12) / 100); add("dien", "d60", 25); add("dien", "ong", fa * 1.6 * f);
  add("dien", "ml", v.nml);

  /* ---- Nước ---- */
  if (wc) { ["cau", "lava", "sen", "xit", "guong", "pheu"].forEach(k => add("nuoc", k, wc)); add("nuoc", "phukien", wc); }
  add("nuoc", "chau", v.pb); add("nuoc", "pheu", 1);
  if (v.bon !== "no") add("nuoc", { inox1: "bon", inox15: "bon15", nhua1: "bonnhua" }[v.bon], 1);
  if (v.bom === "1") add("nuoc", "bom", 1);
  if (v.loc === "1") add("nuoc", "locphen", 1);
  add("nuoc", "nong", v.nong);
  add("nuoc", "p21", (8 + 8 * wc + 4 * v.pb) / 4); add("nuoc", "p27", (20 + 6 * wc) / 4); add("nuoc", "p34", 12 / 4);
  add("nuoc", "p60", (8 + 4 * wc + 4 * v.pb) / 4); add("nuoc", "p90", (L + 8) / 4); if (wc) add("nuoc", "p114", (8 + 4 * wc) / 4);

  /* ---- Ngoài nhà ---- */
  if (v.san > 0) add("ngoai", v.sanL === "gach" ? "sangach" : "sanbt", v.san);
  if (v.gieng === "1") add("ngoai", "gieng", 1);
  if (v.rao > 0) {
    const cR = comp("Trụ, giằng tường rào", "ngoai"), nT = Math.ceil(v.rao / 3) + 1, area = v.rao * v.raoH;
    member(cR, nT * (v.raoH + .4), 150, 150, 4, 10, 6, 200, nT, .5);
    if (v.raoL === "gach") {
      member(cR, v.rao, 150, 300, 4, 10, 6, 200, Math.round(v.rao / 4), .5);
      add("ngoai", "go", area * 58 * 1.03 * hs.xay);
      vua("ngoai", area * .017 + area * 2 * .017);
      add("ngoai", "lot", area * 2 / 10 / 18); add("ngoai", "sng", area * 2 / 5 / 18);
      add("ngoai", "dao", v.rao * .3 * .4);
    } else add("ngoai", v.raoL === "b40" ? "b40" : "ratsat", area);
  }
  if (v.congW > 0) {
    add("ngoai", "congsat", v.congW * 1.8);
    member(comp("Trụ cổng", "ngoai"), 2 * 2.4, 250, 250, 4, 12, 6, 150, 2, .5);
  }

  /* ---- Thiết kế, giấy phép ---- */
  if (v.tk === "mau") add("cong", "tkmau", 1);
  if (v.tk === "rieng") add("cong", "tkrieng", A + up);
  if (v.phep === "1") add("cong", "phep", 1);

  /* ---- Thép, cốp pha: đổ từ cấu kiện về hạng mục ---- */
  let kgAll = 0, cfAll = 0, btAll = 0; const steelByPhi = {};
  compOrder.forEach(nm => {
    const c = comps[nm];
    btAll += c.bt; cfAll += c.cf;
    for (const d in c.steel) {
      const kg = c.steel[d]; kgAll += kg; steelByPhi[d] = (steelByPhi[d] || 0) + kg;
      add(c.sec, "t" + d, +d < 10 ? kg : kg / (KGM[d] * 11.7));
    }
  });
  add("kc", "copha", cfAll);
  add("kc", "kem", kgAll * .012); add("kc", "dinh", (A + up) * .12);

  /* ---- Nhân công ---- */
  const kMong = { don: .3, cu: .4, bang: .5, coc: .4 }[G.mong];
  const kMai = { ton: .2, ngoi: .4, btngoi: .8, bt: .5 }[v.mai];
  const qdMong = A * kMong, qdMai = A * kMai, qdKhung = A + up + Ah * .7;
  add("cong", "nct", qdMong + qdMai + qdKhung);
  add("cong", "nch", floorA);

  /* ---- Làm tròn, tính tiền ---- */
  const mf = k => { const c = P[k].m; if (!c) return 1; const o = v["muc" + c.toUpperCase()]; return +(o && o !== "auto" ? o : v.muc); };
  const thau = v.tt === "thau";
  const laborMul = thau ? 1 + price("ncthau") / 100 : 1;
  const secs = []; let sum = 0, tkSum = 0;
  for (const [id, name] of SEC) {
    if (id !== "cong" && !Object.keys(items[id]).length) continue;
    const rows = []; let t = 0;
    for (const k in items[id]) {
      let q = items[id][k];
      if (STEEL_KEYS.includes(k)) q = Math.round(q * 10) / 10;
      else if (COARSE.includes(k)) q = Math.ceil(q * 10 - 1e-6) / 10;
      else q = Math.ceil(q - 1e-6);
      if (k === "go" || k === "gt") q = Math.ceil(q / 100) * 100;
      const labor = k === "nct" || k === "nch";
      const pr = price(k) * mf(k) * (labor ? hs.nc * laborMul : 1);
      rows.push({ k, n: P[k].n, u: P[k].u, q, pr, tt: q * pr });
      t += q * pr;
      if (k === "tkmau" || k === "tkrieng" || k === "phep") tkSum += q * pr;
    }
    rows.sort((x, y) => P[x.k].i - P[y.k].i);
    secs.push({ id, name, rows, t }); sum += t;
  }
  const cong = secs[secs.length - 1];
  const extraRow = (k, n, pct, base) => { const tt = base * pct / 100; cong.rows.push({ k, n, u: "%", q: pct, pr: null, tt }); cong.t += tt; return tt; };
  const base0 = sum;
  const other = extraRow("khac", P.khac.n, price("khac"), base0);
  let run = base0 + other, ln = 0, gsv = 0, dpv = 0;
  if (thau) { ln = extraRow("lnthau", P.lnthau.n, price("lnthau"), run); run += ln; }
  if (v.gs > 0) { gsv = extraRow("gs", "Giám sát thi công", v.gs, run); }
  if (v.dp > 0) { dpv = extraRow("dp", "Dự phòng phát sinh", v.dp, run); }
  sum = run + gsv + dpv;
  const otherSum = other + ln + gsv + dpv + tkSum;

  const rowOf = k => { let r = null; cong.rows.forEach(x => { if (x.k === k) r = x; }); return r; };
  const labT = rowOf("nct") ? rowOf("nct").tt : 0, labH = rowOf("nch") ? rowOf("nch").tt : 0;
  const matSum = sum - labT - labH - otherSum;

  /* ---- Giai đoạn chi trả ---- */
  const sec = id => { const s = secs.find(x => x.id === id); return s ? s.t : 0; };
  const wsum = qdMong + qdKhung + qdMai || 1;
  const raw = [
    { name: "1. Móng, nền, hầm tự hoại", t: sec("mong") + labT * qdMong / wsum, tip: "Chuẩn bị tiền đầu tiên, trả theo từng đợt đổ bê tông." },
    { name: "2. Cột, dầm, sàn, xây tường, tô", t: sec("kc") + sec("xay") + labT * qdKhung / wsum, tip: "Giai đoạn dài nhất, nên đặt vật tư theo từng đợt để tránh hao." },
    { name: "3. Lợp mái", t: sec("mai") + labT * qdMai / wsum, tip: "Làm nhanh, nên lợp trước mùa mưa." },
    { name: "4. Hoàn thiện: gạch, sơn, cửa, điện, nước", t: sec("ht") + sec("cua") + sec("dien") + sec("nuoc") + labH, tip: "Khoản dễ phát sinh nhất: gạch, thiết bị, cửa thường đổi theo ý chủ nhà." }
  ];
  if (sec("ngoai") > 0) raw.push({ name: "5. Ngoài nhà: sân, tường rào, cổng", t: sec("ngoai"), tip: "Có thể làm sau khi dọn vào ở nếu cần chia nhỏ khoản tiền." });
  if (tkSum > 0) raw.push({ name: "Thiết kế, giấy phép", t: tkSum, tip: "Chi trước khi khởi công." });
  const k = otherSum - tkSum;
  const rawTot = raw.reduce((a, s) => a + s.t, 0);
  const stages = raw.map(s => ({ name: s.name, t: s.t * (1 + (otherSum - tkSum) / (rawTot - tkSum || 1)) , tip: s.tip }));
  // chuẩn hóa để tổng các giai đoạn đúng bằng tổng chi phí
  const stTot = stages.reduce((a, s) => a + s.t, 0);
  stages.forEach(s => { s.t = s.t * sum / stTot; s.pct = s.t / sum * 100; });

  /* ---- Vật tư chính ---- */
  const tot = key => { let q = 0; secs.forEach(s => s.rows.forEach(r => { if (r.k === key) q += r.q; })); return q; };
  const main = ["xm", "cv", "cx", "cl", "d12", "d46", "go", "gt", "aac", "t6", "t8", "t10", "t12", "t14", "t16", "t18"].map(key => {
    let q = tot(key);
    if (STEEL_KEYS.includes(key)) q = Math.ceil(q - 1e-6);
    else if (COARSE.includes(key)) q = Math.round(q * 10) / 10;
    return { k: key, n: P[key].n, u: P[key].u, q };
  }).filter(r => r.q > 0);

  return { pl, secs, sum, main, stages, comps: compOrder.map(n => comps[n]), geo: G, A, Ah, up, floorSum: A + up, floorAll: floorA,
    kgAll, cfAll, btAll, steelByPhi, nCol: G.nCol, matSum, labSum: labT + labH, otherSum, roofBT, nSo, nDi };
}

/* ================= SO SÁNH PHƯƠNG ÁN ================= */
const NAME = {
  mai: { ton: "mái tôn", ngoi: "mái ngói (khung thép)", btngoi: "đúc bê tông dán ngói", bt: "đúc bê tông phẳng" },
  mong: { don: "móng đơn", cu: "móng đơn + cừ tràm", bang: "móng băng", coc: "móng cọc" },
  muc: { "0.85": "mức tiết kiệm", "1": "mức trung bình", "1.35": "mức khá" },
  tuong: { "10": "tường 10", "20": "tường 20" }, cua: { nhom: "cửa nhôm kính", sat: "cửa sắt kính", go: "cửa gỗ" }
};
function whatIf(v, opt) {
  const base = calc(v, opt).sum, out = [];
  const tryV = (group, label, patch) => { const w = Object.assign({}, v, patch); out.push({ group, label, delta: calc(w, opt).sum - base }); };
  MAI_OK[v.kieu].filter(m => m !== v.mai).forEach(m => tryV("Mái", "Đổi sang " + NAME.mai[m], { mai: m }));
  tryV("Nền tầng trệt", v.nenK === "bt" ? "Đổi sang nền đầm cát, đá 4×6, cán hồ" : "Đổ sàn bê tông cốt thép thay nền đầm cát", { nenK: v.nenK === "bt" ? "cat" : "bt" });
  if (v.mai === "ton" && v.tonLoai === "tl") tryV("Mái", "Dùng tôn xốp cách nhiệt", { tonLoai: "xop" });
  const cur = pickMong(v);
  const list = v.dat === "tot" ? ["don", "bang"] : v.dat === "yeu" ? ["cu", "bang", "coc"] : ["bang", "coc"];
  list.filter(m => m !== cur).forEach(m => tryV("Móng", "Đổi sang " + NAME.mong[m], { mong: m }));
  ["0.85", "1", "1.35"].filter(m => m !== v.muc).forEach(m => tryV("Mức trang bị", "Chọn " + NAME.muc[m], { muc: m }));
  tryV("Tường", "Đổi sang " + NAME.tuong[v.tuong === "10" ? "20" : "10"], { tuong: v.tuong === "10" ? "20" : "10" });
  if (v.xay === "ong") tryV("Tường", "Xây gạch nhẹ AAC thay gạch ống", { xay: "aac" });
  ["nhom", "sat", "go"].filter(m => m !== v.cua).forEach(m => tryV("Cửa", "Đổi sang " + NAME.cua[m], { cua: m }));
  if (v.tran !== "no" && !(v.mai === "bt" || v.mai === "btngoi")) tryV("La phông", "Bỏ la phông", { tran: "no" });
  if (v.son === "ba") tryV("Sơn", "Không bả matit", { son: "son" });
  if (v.tt === "tho") tryV("Cách thi công", "Giao nhà thầu làm phần xây dựng", { tt: "thau" });
  return out;
}

/* ================= LỜI KHUYÊN ================= */
function advise(v, r) {
  const out = [], G = r.geo;
  const need = (v.pk * 16 + v.pn * 10 + v.pb * 12 + v.pt * 5 + v.wc * 3.5 + v.pa * 12 + v.kho * 6) * 1.1;
  const use = r.floorSum * .88;
  if (need > use * 1.05) out.push({ lv: "bad", t: `Nhà hơi chật: các phòng đã chọn cần khoảng ${Math.round(need)} m² sử dụng, nhưng nhà chỉ có khoảng ${Math.round(use)} m². Nên tăng diện tích, thêm tầng hoặc bớt phòng.` });
  else if (need < use * .55 && r.floorSum > 40) out.push({ lv: "info", t: `Nhà còn dư khoảng ${Math.round(use - need)} m² so với số phòng đã chọn, có thể thêm phòng hoặc làm phòng rộng hơn.` });
  if (G.shape.clipped) out.push({ lv: "warn", t: "Phần khuyết của nhà chữ L quá lớn so với nhà, phần mềm đã tự thu nhỏ lại." });
  if (v.bc > 0 && +v.tang !== 2) out.push({ lv: "info", t: "Ban công chỉ được tính khi nhà có lầu." });
  if (v.mong !== "auto") {
    if (v.dat !== "tot" && v.mong === "don") out.push({ lv: "bad", t: "Đất yếu mà làm móng đơn trần dễ lún lệch, nứt tường. Nên chọn móng băng, cừ tràm hoặc cọc." });
    if (v.dat === "rat" && v.mong !== "coc" && v.mong !== "bang") out.push({ lv: "warn", t: "Đất rất yếu (ruộng sâu, ao lấp) nên dùng móng cọc hoặc móng băng có xử lý nền." });
    if (v.dat === "tot" && v.mong === "coc") out.push({ lv: "info", t: "Đất tốt thường không cần móng cọc, móng đơn hoặc móng băng sẽ tiết kiệm hơn." });
  }
  if (G.mong === "don" && G.B >= 1.8) out.push({ lv: "warn", t: `Móng đơn tính ra khá lớn (${G.B.toFixed(1)} m), nên xét móng băng cho gọn và an toàn.` });
  if (G.mong === "coc" && G.cocN > 4) out.push({ lv: "info", t: "Mỗi móng cần nhiều cọc, nên thuê kỹ sư tính lại tải và địa chất." });
  if (v.mai === "ton" && v.W > 6) out.push({ lv: "warn", t: "Nhịp mái trên 6 m cần kèo thép chắc, nên có kỹ sư tính kèo." });
  if (v.H > 4.5) out.push({ lv: "info", t: "Tường cao trên 4,5 m nên có thêm giằng tường giữa chiều cao." });
  if (v.dat !== "tot" && v.nen < .5) out.push({ lv: "warn", t: "Đất thấp, yếu nên tôn nền cao tối thiểu 0,5 m để tránh ngập và ẩm." });
  if (v.nenK === "cat" && (v.dat !== "tot" || v.nen >= .8)) out.push({ lv: "warn", t: v.dat !== "tot" ? "Nền đất yếu, đầm cát dễ lún làm nứt nền gạch. Nên cân nhắc đổ sàn bê tông cốt thép." : "Tôn nền cao từ 0,8 m trở lên, lớp cát dày dễ lún. Nên cân nhắc đổ sàn bê tông cốt thép." });
  if (v.nenK === "bt" && v.dat === "tot" && v.nen < .5) out.push({ lv: "info", t: "Đất tốt, nền thấp thì đầm cát kỹ rồi đổ lót đá 4×6 thường đã đủ, sàn bê tông cốt thép tốn thêm tiền." });
  if (v.nenK === "bt" && v.sanA > 200) out.push({ lv: "warn", t: "Bước thép sàn nền trên 200 mm là thưa, nên dùng 200 mm trở xuống." });
  if (v.planMsg) out.push({ lv: "warn", t: "Bản vẽ mặt bằng chưa dùng được: " + v.planMsg + " Phần mềm đang tính tự động theo các lựa chọn." });
  if (v.pl) {
    if (v.pl.unmarked.n) out.push({ lv: "info", t: `Bản vẽ còn ${v.pl.unmarked.n} khoảng kín chưa gắn tên phòng (khoảng ${Math.round(v.pl.unmarked.a)} m²). Gắn tên phòng để tính gạch nền, ốp vệ sinh chính xác hơn.` });
    if (v.pl.dangling) out.push({ lv: "warn", t: `Bản vẽ có ${v.pl.dangling} đầu tường chưa nối với tường khác, nên kiểm tra lại các góc.` });
    if (v.pl.stray) out.push({ lv: "info", t: `Có ${v.pl.stray} đoạn tường nằm rời ngoài nhà, phần mềm không tính.` });
    if (+v.tang === 2) out.push({ lv: "info", t: "Nhà có lầu: phần mềm coi tầng lầu có tường và cửa giống tầng trệt." });
  }
  if (v.wc === 0) out.push({ lv: "info", t: "Chưa có nhà vệ sinh trong nhà. Nên có ít nhất 1 phòng." });
  if (+v.tang === 2 && v.tuong === "20") out.push({ lv: "info", t: "Nhà 2 tầng khung bê tông cốt thép chỉ cần tường 10 là đủ, tường 20 tốn thêm gạch và nhân công." });
  if (G.mong === "cu" && v.dat !== "tot" && +v.tang > 1) out.push({ lv: "warn", t: "Móng cừ tràm chỉ phù hợp nhà 1 tầng nhẹ." });
  if (v.rao > 0 && v.raoL === "gach" && v.raoH > 2.4) out.push({ lv: "warn", t: "Tường rào gạch cao trên 2,4 m cần trụ lớn hơn và giằng giữa, nên nhờ kỹ sư xem lại." });
  if (v.tt === "thau") out.push({ lv: "info", t: "Đã tính theo nhà thầu: nhân công cao hơn thợ khoán và cộng thêm quản lý, lợi nhuận. Hai tỉ lệ này sửa được ở thẻ Đơn giá." });
  if (!out.length) out.push({ lv: "ok", t: "Các lựa chọn hợp lý, chưa thấy điểm bất thường." });
  return out;
}

const E = { P, LIST, GROUPS, KGM, SEC, NAME, MAI_OK, ENUM, ENUM_DEF, LIM, sanitize, planClean, summarize, pickMong, shape, geom, calc, whatIf, advise, STEEL_KEYS };
if (typeof module !== "undefined" && module.exports) module.exports = E; else g.Engine = E;
})(typeof window !== "undefined" ? window : globalThis);
