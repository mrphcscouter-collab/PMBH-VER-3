(function () {
"use strict";
const E = window.Engine;
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (x, d) => x.toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 1 : d });
const money = x => x >= 1e9 ? nf(x / 1e9, 2) + " tỷ" : nf(Math.round(x / 1e6), 0) + " triệu";
const dm = x => { const m = Math.round(x / 1e6); return m === 0 ? "gần như không đổi" : (m > 0 ? "+" : "−") + nf(Math.abs(m), 0) + " triệu"; };
const digits = s => String(s || "").replace(/\D/g, "");

/* ================= DỮ LIỆU ================= */
const DEF = { khach: "", phone: "", diachi: "", W: 5, L: 16, hien: 1.5, H: 3.6, tang: "1", pk: 1, pn: 2, pb: 1, pt: 0, wc: 1,
  kieu: "ong", mai: "ton", mong: "auto", dat: "tot", nen: .45, tuong: "10", gach: "g60", tran: "tc", son: "ba", cua: "nhom", cuaC: "4",
  muc: "1", kc: "khung", mac: "200", hh: 5, ov: {} };
DEF.plan = null;
for (const k in E.LIM) if (!(k in DEF)) DEF[k] = E.LIM[k][2];
for (const k in E.ENUM_DEF) if (!(k in DEF)) DEF[k] = E.ENUM_DEF[k];
const PERSONAL = ["khach", "phone", "diachi"];
const FILE = window.GIA_CUA_HANG || {};
let S = Object.assign({}, DEF, store.get("nha2") || {});
S.ov = Object.assign({}, S.ov || {});
let shop = Object.assign({ ten: "", dt: "", dc: "" }, FILE.shop || {}, store.get("shop") || {});
let user = store.get("gia") || {};
let heso = Object.assign({ thep: 1, bt: 1, xay: 1, nc: 1 }, FILE.heso || {}, store.get("heso") || {});
let saved = store.get("luu") || [];
let mode = store.get("mode") === "shop" ? "shop" : "khach";
let page = "form";
let cache = null;

const baseP = k => (FILE.gia && FILE.gia[k] != null) ? +FILE.gia[k] : E.P[k].p;
const priceOf = k => user[k] != null ? user[k] : baseP(k);
const opts = () => ({ price: priceOf, heso });

/* ================= MẪU NHÀ, TÙY CHỌN ================= */
const PRESETS = [
  { n: "Nhà cấp 4 nhỏ", d: "4×14 m, 1 phòng ngủ", c: { W: 4, L: 14, hien: 1, pk: 1, pn: 1, pb: 1, pt: 0, wc: 1, kieu: "ong", mai: "ton", tang: "1" } },
  { n: "Cấp 4 mái tôn", d: "5×16 m, 2 phòng ngủ", c: { W: 5, L: 16, hien: 1.5, pk: 1, pn: 2, pb: 1, pt: 0, wc: 1, kieu: "ong", mai: "ton", tang: "1" } },
  { n: "Mái Thái", d: "8×14 m, 3 phòng ngủ", c: { W: 8, L: 14, hien: 2, pk: 1, pn: 3, pb: 1, pt: 1, wc: 2, kieu: "thai", mai: "ngoi", tang: "1" } },
  { n: "Nhà hộp 1 lầu", d: "5×12 m, 3 phòng ngủ", c: { W: 5, L: 12, hien: 0, pk: 1, pn: 3, pb: 1, pt: 1, wc: 2, kieu: "hop", mai: "ton", tang: "2" } },
  { n: "Mái bằng đúc", d: "6×12 m, 2 phòng ngủ", c: { W: 6, L: 12, hien: 1.5, pk: 1, pn: 2, pb: 1, pt: 0, wc: 1, kieu: "bang", mai: "bt", tang: "1" } }
];
const OPT = {
  tang: [["1", "1 trệt"], ["1.5", "Trệt + gác lửng"], ["2", "Trệt + 1 lầu"]],
  kieu: [["ong", "Cấp 4 mái tôn"], ["thai", "Mái Thái"], ["nhat", "Mái Nhật"], ["hop", "Nhà hộp"], ["bang", "Mái bằng đúc"]],
  mai: [["ton", "Tôn"], ["ngoi", "Ngói"], ["btngoi", "Đúc dán ngói"], ["bt", "Đúc phẳng"]],
  dat: [["tot", "Đất cứng"], ["yeu", "Đất yếu"], ["rat", "Rất yếu (ao, mương lấp)"]],
  mong: [["auto", "Để kỹ sư chọn"], ["don", "Móng đơn"], ["cu", "Đơn + cừ tràm"], ["bang", "Móng băng"], ["coc", "Móng cọc"]],
  tuong: [["10", "Tường 10"], ["20", "Tường 20"]],
  gach: [["g60", "Gạch 60×60"], ["g80", "Gạch 80×80"], ["g50", "Gạch 50×50"]],
  tran: [["tc", "Thạch cao"], ["pvc", "Nhựa PVC"], ["no", "Không làm"]],
  son: [["ba", "Bả + sơn"], ["son", "Sơn không bả"], ["no", "Không sơn"]],
  cua: [["nhom", "Nhôm kính"], ["sat", "Sắt kính"], ["go", "Gỗ"]],
  cuaC: [["2", "Cửa chính 2 cánh"], ["4", "Cửa chính 4 cánh"]],
  muc: [["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  kc: [["khung", "Khung bê tông cốt thép"], ["tuong", "Tường chịu lực + giằng"]],
  mac: [["200", "Bê tông M200"], ["250", "Bê tông M250"]],
  nenK: [["cat", "Đầm cát, đá 4×6, cán hồ, lát gạch"], ["bt", "Đổ sàn bê tông cốt thép"]],
  sanLop: [["1", "1 lớp"], ["2", "2 lớp"]], sanPhi: [["6", "Ø6"], ["8", "Ø8"], ["10", "Ø10"]],
  dang: [["cn", "Chữ nhật"], ["L", "Chữ L"]],
  soK: [["auto", "Tự chọn"], ["s", "Nhỏ 0,9×1,2"], ["m", "Vừa 1,2×1,4"], ["l", "Lớn 1,6×1,6"]],
  cuaP: [["auto", "Giống loại cửa đã chọn"], ["go", "Gỗ công nghiệp"], ["nhua", "Nhựa composite"], ["nhom", "Nhôm kính"]],
  xay: [["ong", "Gạch ống"], ["aac", "Gạch nhẹ AAC"]],
  tonLoai: [["tl", "Tôn lạnh màu"], ["xop", "Tôn xốp cách nhiệt"]],
  opWC: [["1.2", "1,2 m"], ["1.8", "1,8 m"], ["2.4", "Tới trần"]],
  opBep: [["auto", "Tự chọn"], ["0", "Không ốp"], ["0.6", "Cao 0,6 m"], ["1.2", "Cao 1,2 m"]],
  mucG: [["auto", "Theo mức chung"], ["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  mucS: [["auto", "Theo mức chung"], ["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  mucC: [["auto", "Theo mức chung"], ["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  mucV: [["auto", "Theo mức chung"], ["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  mucD: [["auto", "Theo mức chung"], ["0.85", "Tiết kiệm"], ["1", "Trung bình"], ["1.35", "Khá"]],
  diemD: [["0.8", "Ít"], ["1", "Vừa"], ["1.3", "Nhiều"]],
  bon: [["inox1", "Inox 1000L"], ["inox15", "Inox 1500L"], ["nhua1", "Nhựa 1000L"], ["no", "Không dùng bồn"]],
  bom: [["0", "Không"], ["1", "Có"]], loc: [["0", "Không"], ["1", "Có"]], gieng: [["0", "Không"], ["1", "Có"]],
  phot: [["gach", "Xây gạch"], ["nhua", "Bể composite"]],
  sanL: [["bt", "Đổ bê tông"], ["gach", "Lát gạch"]],
  raoL: [["gach", "Xây gạch"], ["b40", "Lưới B40"], ["sat", "Sắt hộp"]],
  tt: [["tho", "Thợ khoán, chủ nhà mua vật tư"], ["thau", "Nhà thầu trọn gói"]],
  tk: [["0", "Chưa tính"], ["mau", "Bản vẽ mẫu"], ["rieng", "Thiết kế riêng"]],
  phep: [["0", "Chưa tính"], ["1", "Có xin phép"]]
};
/* Nhóm tùy chọn chi tiết: [mã, tiêu đề, danh sách trường]. Trường: c = chọn, n = nhập số, s = nút cộng trừ */
const DETAIL = [
  ["mb", "Mặt bằng, hiên, gác, ban công", [
    { t: "c", k: "dang", l: "Hình dạng mặt bằng" },
    { t: "n", k: "Lw", l: "Phần khuyết, rộng (m)", st: .1, u: "m", If: "dang=L" }, { t: "n", k: "Ll", l: "Phần khuyết, dài (m)", st: .1, u: "m", If: "dang=L" },
    { t: "n", k: "hienS", l: "Hiên sau (m)", st: .1, u: "m" },
    { t: "n", k: "gacPct", l: "Gác lửng chiếm (% diện tích)", st: 5, u: "%", If: "tang=1.5" },
    { t: "n", k: "bc", l: "Ban công (m²)", st: .5, u: "m²", If: "tang=2" }]],
  ["nt", "Nền tầng trệt", [
    { t: "c", k: "nenK", l: "Kiểu nền" },
    { t: "n", k: "lotD", l: "Dày lớp bê tông lót đá 4×6 (cm)", st: 1, u: "cm", If: "nenK=cat" },
    { t: "n", k: "sanD", l: "Dày sàn bê tông (cm)", st: 1, u: "cm", If: "nenK=bt" },
    { t: "c", k: "sanLop", l: "Số lớp thép sàn", If: "nenK=bt" }, { t: "c", k: "sanPhi", l: "Thép sàn", If: "nenK=bt" },
    { t: "n", k: "sanA", l: "Bước thép (mm)", st: 10, u: "mm", If: "nenK=bt" }]],
  ["ph", "Phòng khác", [
    { t: "s", k: "pa", l: "Phòng ăn riêng" }, { t: "s", k: "kho", l: "Kho, phòng phụ" }]],
  ["cu", "Cửa đi, cửa sổ", [
    { t: "n", k: "nSo", l: "Số cửa sổ (0 = tự tính)", st: 1 }, { t: "n", k: "nDi", l: "Số cửa phòng (0 = tự tính)", st: 1 },
    { t: "c", k: "soK", l: "Cỡ cửa sổ" }, { t: "c", k: "cuaP", l: "Loại cửa phòng" },
    { t: "s", k: "cuaSau", l: "Cửa hậu, cửa phụ" }, { t: "n", k: "vach", l: "Vách kính (m²)", st: 1, u: "m²" }]],
  ["tm", "Tường, mái, trần", [
    { t: "c", k: "xay", l: "Vật liệu xây tường" },
    { t: "n", k: "tn", l: "Tường ngăn trong nhà (m dài, 0 = tự tính)", st: 1, u: "m" },
    { t: "c", k: "tonLoai", l: "Loại tôn", If: "mai=ton" },
    { t: "n", k: "doc", l: "Độ dốc mái (độ, 0 = tự chọn)", st: 1, u: "độ", If: "mai=ton|ngoi|btngoi" },
    { t: "n", k: "ove", l: "Mái đua ra (m, 0 = tự chọn)", st: .1, u: "m", If: "mai=ton|ngoi|btngoi" }]],
  ["ol", "Ốp gạch", [
    { t: "c", k: "opWC", l: "Ốp tường nhà vệ sinh cao" }, { t: "c", k: "opBep", l: "Ốp tường bếp" },
    { t: "n", k: "opMt", l: "Ốp mặt tiền (m²)", st: 1, u: "m²" }]],
  ["mu", "Mức trang bị cho từng loại", [
    { t: "c", k: "mucG", l: "Gạch ốp lát" }, { t: "c", k: "mucS", l: "Sơn" }, { t: "c", k: "mucC", l: "Cửa" },
    { t: "c", k: "mucV", l: "Thiết bị vệ sinh" }, { t: "c", k: "mucD", l: "Điện (đèn, ổ cắm, công tắc, quạt)" }]],
  ["dn", "Điện, nước, thiết bị", [
    { t: "c", k: "diemD", l: "Số điểm điện" }, { t: "s", k: "nml", l: "Máy lạnh" }, { t: "s", k: "nong", l: "Máy nước nóng" },
    { t: "c", k: "bon", l: "Bồn chứa nước" }, { t: "c", k: "bom", l: "Máy bơm nước" }, { t: "c", k: "loc", l: "Lọc nước phèn" },
    { t: "c", k: "phot", l: "Hầm tự hoại" }, { t: "c", k: "gieng", l: "Giếng khoan" }]],
  ["ng", "Ngoài nhà: sân, tường rào, cổng", [
    { t: "n", k: "san", l: "Sân (m²)", st: 5, u: "m²" }, { t: "c", k: "sanL", l: "Mặt sân", If: "san>0" },
    { t: "n", k: "rao", l: "Tường rào (m dài)", st: 1, u: "m" }, { t: "n", k: "raoH", l: "Cao tường rào (m)", st: .1, u: "m", If: "rao>0" },
    { t: "c", k: "raoL", l: "Kiểu rào", If: "rao>0" }, { t: "n", k: "congW", l: "Cổng rộng (m)", st: .5, u: "m" }]],
  ["ck", "Cách thi công, chi phí khác", [
    { t: "c", k: "tt", l: "Ai thi công" }, { t: "c", k: "tk", l: "Bản vẽ thiết kế" }, { t: "c", k: "phep", l: "Xin phép xây dựng" },
    { t: "n", k: "gs", l: "Giám sát (% chi phí)", st: 1, u: "%" }, { t: "n", k: "dp", l: "Dự phòng phát sinh (% chi phí)", st: 1, u: "%" }]]
];
const DETAIL_KEYS = DETAIL.reduce((a, g) => a.concat(g[2].map(f => f.k)), []);
const fieldOn = (f, v) => {
  if (!f.If) return true;
  const m = f.If.match(/^(\w+)(=|>)(.+)$/);
  return m[2] === ">" ? v[m[1]] > +m[3] : m[3].split("|").includes(String(v[m[1]]));
};
const ROOMS = [["pk", "Phòng khách"], ["pn", "Phòng ngủ"], ["pb", "Bếp, ăn"], ["pt", "Phòng thờ"], ["wc", "Nhà vệ sinh"]];

const chips = (k, label, extra) => `${label ? `<div class="lbl">${label}</div>` : ""}<div class="chips" data-k="${k}" role="group" aria-label="${esc(label || k)}"></div>${extra || ""}`;
const num = (k, label, step, at) => `<label class="f"${at || ""}>${label}<input type="number" inputmode="decimal" step="${step}" data-n="${k}"></label>`;
const ifAt = f => f.If ? ` data-if="${f.If}"` : "";
const stepper = (k, n, at) => `<div class="stp"${at || ""}><span>${n}</span><div><button type="button" data-d="-1" data-s="${k}" aria-label="Bớt ${n}">−</button><b data-v="${k}">0</b><button type="button" data-d="1" data-s="${k}" aria-label="Thêm ${n}">+</button></div></div>`;
function detailHTML() {
  return DETAIL.map(([id, title, fs]) => {
    let body = "", run = "";
    const flush = () => { if (run) { body += `<div class="grid" style="margin:8px 0">${run}</div>`; run = ""; } };
    fs.forEach(f => {
      if (f.t === "n") run += num(f.k, f.l, f.st, ifAt(f));
      else { flush(); body += f.t === "s" ? stepper(f.k, f.l, ifAt(f)) : `<div${ifAt(f)} style="margin-top:8px">${chips(f.k, f.l)}</div>`; }
    });
    flush();
    return `<details data-grp="${id}"><summary><span>${title}</span><span class="cnt" data-cnt="${id}"></span></summary><div>${body}</div></details>`;
  }).join("");
}

function buildForm() {
  $("p-form").innerHTML = `
  <div class="card"><h2>Chọn nhanh một mẫu nhà</h2><div class="pre">${PRESETS.map((p, i) => `<button type="button" data-pre="${i}"><b>${p.n}</b><span>${p.d}</span></button>`).join("")}</div>
  <p class="hint">Chọn mẫu gần giống nhà bạn, rồi sửa lại các mục bên dưới.</p></div>
  <div class="card"><h2>1. Kích thước nhà</h2><div class="grid">${num("W", "Chiều ngang (m)", .1)}${num("L", "Chiều dài (m)", .1)}${num("hien", "Hiên trước (m)", .1)}${num("H", "Cao tường (m)", .1)}</div>
   ${chips("tang", "Số tầng")}<p class="hint" id="dt"></p></div>
  <div class="card"><h2>2. Số phòng</h2>${ROOMS.map(([k, n]) => `<div class="stp"><span>${n}</span><div><button type="button" data-d="-1" data-s="${k}" aria-label="Bớt ${n}">−</button><b data-v="${k}">0</b><button type="button" data-d="1" data-s="${k}" aria-label="Thêm ${n}">+</button></div></div>`).join("")}</div>
  <div class="card"><h2>3. Kiểu nhà và mái</h2>${chips("kieu", "")}${chips("mai", "Vật liệu mái")}</div>
  <div class="card"><h2>4. Đất và móng</h2>${chips("dat", "Nền đất ở chỗ cất nhà")}<div class="grid" style="margin-top:10px">${num("nen", "Tôn nền cao (m)", .05)}</div>${chips("mong", "Loại móng")}<div class="hint" id="mongHint"></div></div>
  <div class="card"><h2>5. Hoàn thiện</h2>${chips("tuong", "Tường bao")}${chips("gach", "Gạch lát nền")}${chips("tran", "La phông")}${chips("son", "Sơn tường")}${chips("cua", "Loại cửa")}${chips("cuaC", "Cửa chính")}${chips("muc", "Mức trang bị (gạch, sơn, cửa, đèn, thiết bị vệ sinh)")}</div>
  <h3 style="margin:16px 4px 6px">Tùy chọn chi tiết, càng điền kỹ càng sát nhà thật</h3>
  <p class="hint" style="margin:0 4px 10px">Không bắt buộc. Bỏ qua thì phần mềm tự chọn mức thông thường.</p>
  ${detailHTML()}
  <div class="btns" style="margin:4px 0 12px"><button class="btn alt" type="button" data-act="rsDetail">Trả các tùy chọn chi tiết về mặc định</button></div>
  <div class="card" id="planCard"></div>
  <div class="card"><h2>6. Để lại liên hệ (không bắt buộc)</h2><div class="grid"><label class="f">Tên gia chủ<input type="text" data-t="khach" autocomplete="name"></label><label class="f">Số điện thoại<input type="tel" data-t="phone" autocomplete="tel"></label><label class="f full">Địa chỉ xây nhà<input type="text" data-t="diachi"></label></div></div>
  <div class="card"><h2>Gợi ý của kỹ sư</h2><div id="advBox"></div></div>`;
}

/* ================= TRANG KẾT CẤU (cửa hàng, kỹ sư) ================= */
const ADV = [
  ["Lưới cột, chiều sâu móng", [["nx", "Bước cột theo ngang tối đa (m)"], ["ny", "Bước cột theo dài tối đa (m)"], ["sau", "Sâu đặt móng (m)"]]],
  ["Móng", [["mb", "Cạnh móng đơn hoặc rộng móng băng (m)"], ["mh", "Dày bản móng (m)"], ["mphi", "Thép móng Ø"], ["ma", "Khoảng cách thép móng (mm)"], ["cocL", "Dài cọc (m)"], ["cocN", "Số cọc mỗi móng"]]],
  ["Cột", [["cb", "Cạnh b (mm)"], ["ch", "Cạnh h (mm)"], ["cn", "Số thép chủ"], ["cphi", "Thép chủ Ø"], ["cd", "Đai Ø"], ["cs", "Bước đai (mm)"]]],
  ["Đà kiềng", [["kb", "b (mm)"], ["kh", "h (mm)"], ["kn", "Số thép chủ"], ["kphi", "Thép chủ Ø"], ["kd", "Đai Ø"], ["ks", "Bước đai (mm)"]]],
  ["Giằng mái", [["rb", "b (mm)"], ["rh", "h (mm)"], ["rn", "Số thép chủ"], ["rphi", "Thép chủ Ø"], ["rd", "Đai Ø"], ["rs", "Bước đai (mm)"]]],
  ["Dầm sàn, sàn", [["fb", "Dầm b (mm)"], ["fh", "Dầm h (mm)"], ["fn", "Số thép chủ dầm"], ["fphi", "Thép chủ dầm Ø"], ["st", "Dày sàn (mm)"], ["sphi", "Thép sàn Ø"], ["sa", "Bước thép sàn (mm)"]]]
];
const PHI = ["mphi", "cphi", "cd", "kphi", "kd", "rphi", "rd", "fphi", "sphi"];
const DIA = [6, 8, 10, 12, 14, 16, 18];
function buildKC() {
  $("p-kc").innerHTML = `
  <div class="card"><h2>Hệ kết cấu</h2>${chips("kc", "")}${chips("mac", "Mác bê tông")}
   <div class="grid" style="margin-top:10px">${num("hh", "Hao hụt thép (%)", 1)}</div>
   <p class="hint">Bỏ trống các ô bên dưới để dùng giá trị tự động (hiện mờ trong ô). Đây là kích thước sơ bộ để tính khối lượng, không thay cho thiết kế.</p></div>
  <div class="card" id="kcInfo"></div>
  ${ADV.map(([t, f]) => `<details><summary>${t}</summary><div><div class="grid">${f.map(([k, n]) => PHI.includes(k)
    ? `<label class="f">${n}<select data-ov="${k}"><option value="">Tự động</option>${DIA.map(d => `<option value="${d}">Ø${d}</option>`).join("")}</select></label>`
    : `<label class="f">${n}<input type="number" inputmode="decimal" step="any" min="0" data-ov="${k}"></label>`).join("")}</div></div></details>`).join("")}
  <button class="btn alt" id="rsKC" type="button" style="width:100%;margin-bottom:12px">Trả tất cả về tự động</button>
  <div class="card"><h2>Thống kê kết cấu</h2><div id="kcStat"></div></div>`;
}

/* ================= TRANG ĐƠN GIÁ ================= */
function buildGia() {
  const groups = E.GROUPS.map((g, gi) => `<h3>${g}</h3>` + E.LIST.filter(r => r[5] === gi).map(r => `<div class="price" data-name="${esc(r[1].toLowerCase())}"><span>${esc(r[1])} <small style="color:var(--m)">/ ${esc(r[2])}</small></span><input data-k="${r[0]}" type="number" inputmode="numeric" min="0"></div>`).join("")).join("");
  $("p-gia").innerHTML = `
  <div class="card"><h2>Thông tin cửa hàng</h2><div class="grid"><label class="f full">Tên cửa hàng<input id="sTen"></label><label class="f">Điện thoại, Zalo<input id="sDt" type="tel"></label><label class="f">Địa chỉ<input id="sDc"></label></div>
   <p class="hint">Hiện trên đầu trang, trong kết quả in và tin nhắn gửi khách.</p></div>
  <div class="card"><h2>Hệ số hiệu chỉnh</h2><p class="hint" style="margin:0 0 8px">So kết quả với vài công trình thật của bạn, rồi chỉnh các hệ số này (1 = giữ nguyên, 1,1 = tăng 10%).</p>
   <div class="grid"><label class="f">Thép<input data-h="thep" type="number" step="0.01" min="0.5" max="2" inputmode="decimal"></label><label class="f">Bê tông<input data-h="bt" type="number" step="0.01" min="0.5" max="2" inputmode="decimal"></label>
   <label class="f">Gạch xây, vữa<input data-h="xay" type="number" step="0.01" min="0.5" max="2" inputmode="decimal"></label><label class="f">Nhân công<input data-h="nc" type="number" step="0.01" min="0.5" max="2" inputmode="decimal"></label></div></div>
  <div class="card"><h2>Đơn giá (đồng)</h2><input id="gSearch" type="search" placeholder="Tìm vật tư..." aria-label="Tìm vật tư">${groups}</div>
  <div class="btns"><button class="btn" id="xuat" type="button">Tải file gia.js</button><button class="btn alt" id="rsGia" type="button">Về giá mặc định</button></div>
  <p class="hint">Giá và hệ số bạn sửa chỉ lưu trên máy này. Muốn khách thấy giá mới: bấm "Tải file gia.js", rồi tải file đó lên GitHub ghi đè file cũ.</p>`;
}

/* ================= TRẠNG THÁI, LÀM MỚI ================= */
const cur = () => { const v = E.sanitize(S); PERSONAL.forEach(k => v[k] = String(S[k] || "")); return v; };
function save() { store.set("nha2", S); }
function setK(k, val) {
  S[k] = val;
  if (k === "kieu") { const ok = E.MAI_OK[val]; if (!ok.includes(S.mai)) S.mai = ok[0]; }
  save(); refresh();
}
function refresh() {
  const v = cur(), r = E.calc(v, opts());
  cache = { v, r };
  document.querySelectorAll(".chips[data-k]").forEach(box => {
    const k = box.dataset.k;
    let list = OPT[k];
    if (k === "mai") list = list.filter(o => E.MAI_OK[v.kieu].includes(o[0]));
    if (box.dataset.sig !== list.map(o => o[0]).join()) {
      box.dataset.sig = list.map(o => o[0]).join();
      box.innerHTML = list.map(o => `<button type="button" data-v="${o[0]}">${o[1]}</button>`).join("");
    }
    box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === String(v[k]))));
  });
  document.querySelectorAll("b[data-v]").forEach(b => { b.textContent = v[b.dataset.v]; });
  document.querySelectorAll("[data-if]").forEach(el => {
    const m = el.dataset.if.match(/^(\w+)(=|>)(.+)$/);
    const on = m[2] === ">" ? v[m[1]] > +m[3] : m[3].split("|").includes(String(v[m[1]]));
    el.style.display = on ? "" : "none";
  });
  DETAIL.forEach(([id, , fs]) => {
    const n = fs.filter(f => fieldOn(f, v) && String(v[f.k]) !== String(DEF[f.k])).length, c = document.querySelector(`[data-cnt="${id}"]`);
    if (c) { c.textContent = n ? `đã chọn ${n}` : ""; c.style.color = n ? "var(--g)" : ""; }
  });
  $("dt").textContent = `Diện tích sàn ${nf(r.floorSum, 0)} m² (chưa tính hiên ${nf(r.Ah, 1)} m²).`;
  $("liveTotal").textContent = "≈ " + money(r.sum);
  $("liveSub").textContent = `${money(r.sum * .9)} đến ${money(r.sum * 1.1)} · ${nf(r.sum / r.floorSum / 1e6, 1)} triệu/m²`;
  const G = r.geo, nm = E.NAME.mong;
  $("mongHint").textContent = v.mong === "auto"
    ? `Kỹ sư chọn: ${nm[G.mong]}${G.mong === "don" ? `, mỗi móng khoảng ${nf(G.B, 1)}×${nf(G.B, 1)} m` : G.mong === "bang" ? `, rộng khoảng ${nf(G.bb, 1)} m` : G.mong === "coc" ? `, khoảng ${G.cocN} cọc mỗi móng` : ""}.`
    : `Bạn chọn ${nm[G.mong]}.`;
  $("advBox").innerHTML = E.advise(v, r).map(a => `<div class="adv ${a.lv}">${esc(a.t)}</div>`).join("");
  renderPlanCard(v);
  if (page === "kc") fillKC();
}
const planStat = s => `Tường dày 10: ${nf(s.ext10 + s.int10)} m, tường dày 20: ${nf(s.ext20 + s.int20)} m · cửa đi ${s.d.cc.n + s.d.cp.n + s.d.ch.n + s.d.wc.n}, cửa sổ ${s.d.cs.n} · sàn trong nhà ${nf(s.Ain, 0)} m²`;
function renderPlanCard(v) {
  const el = $("planCard"); if (!el) return;
  const has = S.plan && S.plan.w && S.plan.w.length, btn = (a, t, c) => `<button class="btn ${c || ""}" type="button" data-act="${a}">${t}</button>`;
  let h = `<h2>Vẽ mặt bằng nhà (nâng cao)</h2>`;
  if (v.pl) h += `<div class="adv ok">Đang tính theo bản vẽ mặt bằng của bạn.</div><p class="hint">${planStat(v.pl)}.<br>Kích thước nhà, số phòng, tường và cửa được lấy theo bản vẽ.</p><div class="btns" style="margin-top:10px">${btn("planOpen", "Sửa bản vẽ")}${btn("planOff", "Tắt, tính tự động", "alt")}</div>`;
  else if (v.planMsg) h += `<div class="adv warn">${esc(v.planMsg)} Phần mềm đang tính tự động.</div><div class="btns">${btn("planOpen", "Sửa bản vẽ")}${btn("planOff", "Bỏ bản vẽ", "alt")}</div>`;
  else if (has) h += `<p class="hint">Bạn đã vẽ mặt bằng nhưng đang tắt.</p><div class="btns">${btn("planOn", "Dùng lại bản vẽ")}${btn("planOpen", "Sửa bản vẽ", "alt")}</div>`;
  else h += `<p class="hint" style="margin:0 0 10px">Muốn chính xác hơn, bạn vẽ sơ đồ mặt bằng: dựng tường 10 hoặc 20, ngăn phòng, đặt cửa đi, cửa sổ và gắn tên phòng. Phần mềm sẽ tính tường, gạch xây, tô, sơn, gạch lát và cửa theo đúng bản vẽ.</p>${btn("planOpen", "Mở công cụ vẽ mặt bằng")}`;
  el.innerHTML = h;
}
function openPlan() {
  if (!window.PlanEditor) return alert("Công cụ vẽ chưa tải xong, hãy thử lại.");
  const v = cur(); window.PlanEditor.open({ plan: S.plan, W: v.W, L: v.L, tuong: v.tuong, onDone: applyPlan });
}
function applyPlan(plan) {
  if (!plan || !plan.w || !plan.w.length) { S.plan = null; S.usePlan = "0"; save(); fillNums(); refresh(); return; }
  const s = E.summarize(plan); if (!s.ok) return alert(s.msg);
  S.plan = plan; S.usePlan = "1";
  S.W = Math.round(s.bw / 10) / 10; S.L = Math.round(s.bl / 10) / 10;
  const ks = ["pk", "pn", "pb", "pt", "wc", "pa", "kho"];
  if (ks.some(k => s.rm[k].n)) ks.forEach(k => { S[k] = Math.min(E.LIM[k][1], s.rm[k].n); });
  save(); fillNums(); refresh();
}
function planKQ(v) {
  const s = v.pl; if (!s) return "";
  const nm = { pk: "Phòng khách", pn: "Phòng ngủ", pb: "Bếp, ăn", pt: "Phòng thờ", wc: "Vệ sinh", pa: "Phòng ăn", kho: "Kho, phụ", hl: "Hành lang" };
  const door = [["cc", "Cửa chính"], ["cp", "Cửa phòng"], ["cs", "Cửa sổ"], ["ch", "Cửa hậu, phụ"], ["wc", "Cửa vệ sinh"]].filter(([k]) => s.d[k].n).map(([k, n]) => `<tr><td>${n}</td><td>${s.d[k].n} cái</td><td>${nf(s.d[k].a, 1)} m²</td></tr>`).join("");
  const rooms = Object.keys(nm).filter(k => s.rm[k].n).map(k => `<tr><td>${nm[k]}</td><td>${s.rm[k].n} phòng</td><td>${nf(s.rm[k].a, 1)} m²</td></tr>`).join("");
  return `<div class="card"><h2>Mặt bằng bạn đã vẽ</h2>${window.PlanEditor ? window.PlanEditor.svg(S.plan, 340) : ""}
   <table><tr><th>Hạng mục</th><th>Số lượng</th><th>Diện tích</th></tr>
   <tr><td>Tường dày 10</td><td>${nf(s.ext10 + s.int10)} m</td><td></td></tr><tr><td>Tường dày 20</td><td>${nf(s.ext20 + s.int20)} m</td><td></td></tr>${door}${rooms}
   <tr><td><b>Sàn trong nhà</b></td><td></td><td><b>${nf(s.Ain, 1)} m²</b></td></tr></table>
   <p class="hint">Tường, cửa và diện tích sàn tính theo bản vẽ, không còn là con số ước tính.</p></div>`;
}
function fillNums() {
  document.querySelectorAll("[data-n]").forEach(i => { if (document.activeElement !== i) i.value = S[i.dataset.n]; });
  document.querySelectorAll("[data-t]").forEach(i => { if (document.activeElement !== i) i.value = S[i.dataset.t] || ""; });
}

/* ================= TRANG KẾT CẤU ================= */
function fillKC() {
  const { v, r } = cache, a = E.geom(v, true), G = r.geo;
  document.querySelectorAll("[data-ov]").forEach(el => {
    const k = el.dataset.ov, val = S.ov[k];
    if (el.tagName === "SELECT") { el.options[0].text = `Tự động (Ø${a[k]})`; if (document.activeElement !== el) el.value = val ? String(val) : ""; }
    else { el.placeholder = nf(a[k], 2); if (document.activeElement !== el) el.value = val || ""; }
  });
  document.querySelectorAll("#p-kc [data-n]").forEach(i => { if (document.activeElement !== i) i.value = S[i.dataset.n]; });
  $("kcInfo").innerHTML = `<h2>Tính nhanh sơ bộ</h2><table><tr><td>Tải phân bố trên mặt bằng</td><td>${nf(G.q, 2)} T/m²</td></tr>
   <tr><td>Lưới cột</td><td>${G.nxN}×${G.nyN}${v.hien > 0 ? " + " + G.nxN + " cột hiên" : ""} = ${G.nCol} cột</td></tr>
   <tr><td>Lực dọc cột tới hạn</td><td>${nf(G.N, 1)} T</td></tr>
   <tr><td>Sức chịu tải đất dùng tính</td><td>${nf(G.qa, 0)} T/m²</td></tr>
   <tr><td>Móng đang dùng</td><td>${E.NAME.mong[G.mong]}</td></tr>
   <tr><td>Cột</td><td>${G.cb}×${G.ch}, ${G.cn}Ø${G.cphi}, đai Ø${G.cd}a${G.cs}</td></tr></table>`;
  const phis = [6, 8, 10, 12, 14, 16, 18];
  const cs = r.comps.filter(c => c.bt > 0 || Object.keys(c.steel).length);
  $("kcStat").innerHTML = `<div class="scroll"><table><tr><th>Cấu kiện</th><th>BT m³</th><th>Cốp pha m²</th>${phis.map(p => `<th>Ø${p} kg</th>`).join("")}<th>Tổng kg</th></tr>
   ${cs.map(c => { const t = Object.values(c.steel).reduce((s, x) => s + x, 0); return `<tr><td>${esc(c.name)}</td><td>${nf(c.bt, 2)}</td><td>${nf(c.cf, 1)}</td>${phis.map(p => `<td>${c.steel[p] ? nf(c.steel[p], 0) : ""}</td>`).join("")}<td><b>${nf(t, 0)}</b></td></tr>`; }).join("")}
   <tr><td><b>Cộng</b></td><td><b>${nf(r.btAll, 2)}</b></td><td><b>${nf(r.cfAll, 0)}</b></td>${phis.map(p => `<td><b>${r.steelByPhi[p] ? nf(r.steelByPhi[p], 0) : ""}</b></td>`).join("")}<td><b>${nf(r.kgAll, 0)}</b></td></tr></table></div>
   <p class="hint">Thép đã gồm nối chồng 40d, neo, móc đai và hao hụt ${nf(v.hh, 0)}%. Hàm lượng thép trung bình ${nf(r.kgAll / r.btAll, 0)} kg/m³ bê tông, ${nf(r.kgAll / r.floorSum, 1)} kg/m² sàn.</p>`;
}

/* ================= TRANG KẾT QUẢ ================= */
function dateStr() { return new Date().toLocaleDateString("vi-VN"); }
function describe(v) {
  const o = (k, l) => (OPT[k].find(x => x[0] === String(v[k])) || [0, ""])[1];
  return `${o("kieu")}, ${nf(v.W)} × ${nf(v.L)} m${v.dang === "L" ? " (chữ L)" : ""}, ${o("tang").toLowerCase()}`;
}
function changedList(v) {
  const out = [];
  DETAIL.forEach(([, , fs]) => fs.forEach(f => {
    if (!fieldOn(f, v) || String(v[f.k]) === String(DEF[f.k])) return;
    if (f.t === "c") { const o = (OPT[f.k].find(x => x[0] === String(v[f.k])) || [0, ""])[1]; out.push(`${f.l.replace(/ \(.*\)$/, "")}: ${o}`); }
    else out.push(`${f.l.replace(/ \(.*\)$/, "")}: ${nf(v[f.k])}${f.u ? " " + f.u : ""}`);
  }));
  return out;
}
function missing(v) {
  const m = [];
  if (!v.rao && !v.san && !v.congW) m.push("tường rào, sân, cổng");
  if (v.tk === "0") m.push("bản vẽ thiết kế");
  if (v.phep === "0") m.push("chi phí xin phép");
  if (!v.nml) m.push("máy lạnh");
  if (!v.nong) m.push("máy nước nóng");
  m.push("nội thất");
  return m.join(", ");
}
function renderKQ() {
  const { v, r } = cache = (refresh(), cache);
  const lo = r.sum * .9, hi = r.sum * 1.1, G = r.geo;
  const mat = r.matSum / r.sum * 100, lab = r.labSum / r.sum * 100, oth = r.otherSum / r.sum * 100;
  const ph = digits(shop.dt);
  const who = v.khach ? `Gia chủ: ${esc(v.khach)}${v.diachi ? " – " + esc(v.diachi) : ""}<br>` : "";
  let h = `<div class="total">${who}Chi phí dự kiến khoảng<b>${money(r.sum)}</b><small>dao động ${money(lo)} đến ${money(hi)}</small>
   <div class="split"><i class="sp1" style="width:${mat}%"></i><i class="sp2" style="width:${lab}%"></i><i class="sp3" style="width:${oth}%"></i></div>
   <div class="leg"><span style="--c:#e8b04a">Vật tư ${money(r.matSum)}</span><span style="--c:#6fb3a3">Nhân công ${money(r.labSum)}</span><span style="--c:#bcc7c3">Khác ${money(r.otherSum)}</span></div></div>
  <div class="card"><h2>Ngôi nhà của bạn</h2>${esc(describe(v))}.<br>${v.pk} phòng khách, ${v.pn} phòng ngủ, ${v.pb} bếp, ${v.pt} phòng thờ, ${v.wc} vệ sinh${v.pa ? `, ${v.pa} phòng ăn` : ""}${v.kho ? `, ${v.kho} kho, phòng phụ` : ""}.<br>
   ${esc(E.NAME.mong[G.mong])}, ${esc(E.NAME.mai[v.mai])}.<br>Diện tích sàn ${nf(r.floorSum, 0)} m², trung bình ${nf(r.sum / r.floorSum / 1e6, 1)} triệu/m².</div>
  ${planKQ(v)}
  ${changedList(v).length ? `<div class="card"><h2>Các tùy chọn chi tiết bạn đã chọn</h2><ul class="chg">${changedList(v).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
  <div class="btns noprint">${ph ? `<a class="btn" href="tel:${ph}">Gọi cửa hàng</a><a class="btn zalo" href="https://zalo.me/${ph}" target="_blank" rel="noopener">Nhắn Zalo</a>` : ""}
   <button class="btn alt" type="button" data-act="share">Gửi kết quả</button><button class="btn alt" type="button" data-act="print">In, lưu PDF</button>
   ${mode === "shop" ? `<button class="btn alt" type="button" data-act="save" style="grid-column:1/-1">Lưu bản tính này</button>` : ""}</div>
  <div class="card"><h2>Gợi ý của kỹ sư</h2>${E.advise(v, r).map(a => `<div class="adv ${a.lv}">${esc(a.t)}</div>`).join("")}</div>
  <div class="card"><h2>Vật tư chính cần mua</h2><table><tr><th>Vật tư</th><th>Số lượng</th><th>Đơn vị</th></tr>${r.main.map(x => `<tr><td>${x.n}</td><td><b>${nf(x.q)}</b></td><td>${x.u}</td></tr>`).join("")}</table>
   <p class="hint">Bê tông khoảng ${nf(r.btAll, 1)} m³. Thép khoảng ${nf(r.kgAll, 0)} kg gồm hao hụt, nối chồng, ${r.nCol} cột. Số lượng đã làm tròn lên.</p></div>
  <div class="card"><h2>Nên chuẩn bị tiền theo giai đoạn</h2>${r.stages.map(s => `<div class="stage"><div class="r"><span>${s.name}</span><span>${money(s.t)}</span></div><div class="bar2"><i style="width:${s.pct}%"></i></div><small class="hint">${nf(s.pct, 0)}% · ${esc(s.tip)}</small></div>`).join("")}
   <p class="hint">Nên dự phòng thêm 10% cho phát sinh.</p></div>`;
  const wi = E.whatIf(v, opts());
  const groups = {}; wi.forEach(x => (groups[x.group] = groups[x.group] || []).push(x));
  h += `<div class="card"><h2>Nếu đổi lựa chọn thì sao?</h2><table>${Object.keys(groups).map(g => groups[g].map((x, i) => `<tr><td>${i === 0 ? `<small>${g}</small>` : ""}${esc(x.label)}</td><td class="${x.delta > 5e5 ? "up" : x.delta < -5e5 ? "dn" : ""}">${dm(x.delta)}</td></tr>`).join("")).join("")}</table></div>`;
  h += `<h3 class="noprint">Chi tiết từng phần (bấm để mở)</h3>` + r.secs.map(s => `<details><summary><span>${s.name}</span><span>${money(s.t)}</span></summary><div><table><tr><th>Hạng mục</th><th>Số lượng</th><th>Thành tiền</th></tr>${s.rows.map(x => `<tr><td>${esc(x.n)}${x.pr != null ? `<small>${nf(Math.round(x.pr), 0)} đ/${esc(x.u)}</small>` : ""}</td><td>${nf(x.q)} ${x.pr != null ? esc(x.u.split(" ")[0]) : "%"}</td><td>${nf(Math.round(x.tt / 1000) * 1000, 0)}</td></tr>`).join("")}</table></div></details>`).join("");
  if (mode === "shop") h += `<div class="card"><h2>Thống kê kết cấu</h2><div class="scroll" id="kqStat"></div></div>`;
  h += `<p class="note">Đây là ước tính tham khảo cho người mới có ý định cất nhà, không phải báo giá hay dự toán thiết kế. Khối lượng tính theo kích thước sơ bộ, giá lấy theo bảng giá tham khảo và có thể khác ngoài thị trường. Chưa gồm: ${missing(v)}. Nên nhờ thợ hoặc kỹ sư xem lại trước khi làm.${FILE.ghichu ? " " + esc(FILE.ghichu) : ""}</p>`;
  $("kq").innerHTML = h;
  $("shopHead").innerHTML = `<b style="font-size:18px">${esc(shop.ten || "Dự toán xây nhà")}</b><br>${esc(shop.dc)} ${shop.dt ? "· ĐT: " + esc(shop.dt) : ""}<br>Ngày lập: ${dateStr()}`;
  if (mode === "shop") {
    const phis = [6, 8, 10, 12, 14, 16, 18];
    $("kqStat").innerHTML = `<table><tr><th>Ø</th>${phis.map(p => `<th>${p}</th>`).join("")}</tr><tr><td>kg</td>${phis.map(p => `<td>${r.steelByPhi[p] ? nf(r.steelByPhi[p], 0) : ""}</td>`).join("")}</tr></table><p class="hint">Chi tiết từng cấu kiện xem ở thẻ Kết cấu.</p>`;
  }
}

/* ================= HÀNH ĐỘNG ================= */
function shareText() {
  const { v, r } = cache;
  return `${shop.ten || "Dự toán xây nhà"}\n${describe(v)}\nChi phí dự kiến: ${money(r.sum * .9)} đến ${money(r.sum * 1.1)} (khoảng ${money(r.sum)})\n\nVật tư chính:\n${r.main.map(x => `- ${x.n}: ${nf(x.q)} ${x.u}`).join("\n")}\n\n(Ước tính tham khảo)${shop.dt ? "\nTư vấn miễn phí: " + shop.dt : ""}`;
}
function shareLink() {
  const d = {}; Object.keys(DEF).forEach(k => { if (PERSONAL.includes(k) || k === "ov") return; if (String(S[k]) !== String(DEF[k])) d[k] = S[k]; });
  if (Object.keys(S.ov).length) d.ov = S.ov;
  return location.href.split("#")[0] + "#d=" + encodeURIComponent(JSON.stringify(d));
}
async function share() {
  refresh();
  const text = shareText(), url = location.protocol === "file:" ? "" : shareLink();
  try { if (navigator.share) { await navigator.share({ title: shop.ten || "Dự toán xây nhà", text: text + (url ? "\n\nXem lại và chỉnh sửa: " + url : "") }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text + (url ? "\n\n" + url : "")); alert("Đã chép nội dung. Mở Zalo rồi dán vào."); } catch (e) { prompt("Chép nội dung này:", text); }
}
function printAll() { document.querySelectorAll("#kq details").forEach(d => d.open = true); window.print(); }
function saveCalc() {
  const { v, r } = cache;
  saved.unshift({ id: Date.now(), at: new Date().toISOString(), name: v.khach, phone: v.phone, addr: v.diachi, total: r.sum, m2: r.floorSum, desc: describe(v), S: JSON.parse(JSON.stringify(S)) });
  saved = saved.slice(0, 100); store.set("luu", saved);
  alert("Đã lưu. Xem ở thẻ Đã lưu.");
}
function renderLuu() {
  $("p-luu").innerHTML = `<div class="card"><h2>Bản tính đã lưu (${saved.length})</h2>${saved.length ? saved.map(x => `<div class="sv"><div><b>${esc(x.name || "Chưa có tên")}</b> · ${esc(x.phone || "")}<small>${new Date(x.at).toLocaleDateString("vi-VN")} · ${esc(x.desc)} · ${money(x.total)}</small></div><div><button class="btn alt sm" type="button" data-open="${x.id}">Mở</button> <button class="btn alt sm" type="button" data-del="${x.id}" aria-label="Xóa">Xóa</button></div></div>`).join("") : `<p class="hint">Chưa có bản nào. Ở trang kết quả, bấm "Lưu bản tính này".</p>`}</div>
  ${saved.length ? `<div class="btns"><button class="btn" type="button" data-act="csv">Tải danh sách (Excel)</button><button class="btn alt" type="button" data-act="clear">Xóa tất cả</button></div>` : ""}
  <p class="hint">Dữ liệu khách chỉ lưu trên máy này, không gửi đi đâu.</p>`;
}
function csv() {
  const rows = [["Ngày", "Tên", "Điện thoại", "Địa chỉ", "Mô tả", "Diện tích sàn m2", "Dự kiến (triệu)"]].concat(saved.map(x => [new Date(x.at).toLocaleDateString("vi-VN"), x.name, x.phone, x.addr, x.desc, Math.round(x.m2), Math.round(x.total / 1e6)]));
  const t = "﻿" + rows.map(r => r.map(c => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  dl("khach-da-tinh.csv", t, "text/csv;charset=utf-8");
}
function dl(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ================= ĐIỀU HƯỚNG ================= */
function tabs() { return mode === "shop" ? [["form", "Nhà của bạn"], ["kq", "Kết quả"], ["kc", "Kết cấu"], ["gia", "Đơn giá"], ["luu", "Đã lưu"]] : [["form", "Nhà của bạn"], ["kq", "Kết quả"]]; }
function showPage(p) {
  if (!tabs().some(t => t[0] === p)) p = "form";
  page = p;
  document.querySelectorAll(".page").forEach(s => s.classList.toggle("on", s.id === "p-" + p));
  $("nav").innerHTML = tabs().map(t => `<button type="button" role="tab" data-p="${t[0]}" class="${t[0] === p ? "on" : ""}" aria-selected="${t[0] === p}">${t[1]}</button>`).join("");
  if (p === "kq") renderKQ();
  if (p === "kc") fillKC();
  if (p === "luu") renderLuu();
  $("run").textContent = p === "kq" ? "Sửa lại nhà" : "Xem chi tiết";
  window.scrollTo(0, 0);
}
function setMode(m) {
  mode = m; store.set("mode", m);
  $("modeBtn").textContent = m === "shop" ? "Thoát chế độ cửa hàng, kỹ sư" : "Dành cho cửa hàng, kỹ sư";
  showPage(page);
}
function head() {
  $("hName").textContent = shop.ten || "Dự Toán Xây Nhà";
  $("hSub").textContent = shop.dc ? shop.dc : "Tư vấn miễn phí: ước tính vật tư và chi phí";
  const ph = digits(shop.dt), a = $("hCall");
  a.style.display = ph ? "inline-block" : "none"; if (ph) a.href = "tel:" + ph; else a.removeAttribute("href"); a.textContent = "Gọi " + shop.dt;
  document.title = shop.ten ? shop.ten + " – Dự toán xây nhà" : "Dự Toán Xây Nhà";
}

/* ================= SỰ KIỆN ================= */
function fillGia() {
  document.querySelectorAll("#p-gia [data-k]").forEach(i => { if (document.activeElement !== i) i.value = priceOf(i.dataset.k); });
  document.querySelectorAll("#p-gia [data-h]").forEach(i => { if (document.activeElement !== i) i.value = heso[i.dataset.h]; });
  $("sTen").value = shop.ten || ""; $("sDt").value = shop.dt || ""; $("sDc").value = shop.dc || "";
}
function bind() {
  $("nav").onclick = e => { const b = e.target.closest("button[data-p]"); if (b) showPage(b.dataset.p); };
  $("run").onclick = () => showPage(page === "kq" ? "form" : "kq");
  $("modeBtn").onclick = () => setMode(mode === "shop" ? "khach" : "shop");

  document.addEventListener("click", e => {
    const t = e.target;
    const chip = t.closest(".chips button");
    if (chip) { const k = chip.parentNode.dataset.k; setK(k, chip.dataset.v); return; }
    const stp = t.closest(".stp button");
    if (stp) { const k = stp.dataset.s, [a, b] = E.LIM[k]; setK(k, Math.min(b, Math.max(a, (cur()[k]) + (+stp.dataset.d)))); return; }
    const pre = t.closest("[data-pre]");
    if (pre) { DETAIL_KEYS.forEach(k => S[k] = DEF[k]); S.plan = null; S.usePlan = "0"; Object.assign(S, PRESETS[+pre.dataset.pre].c); S.ov = {}; save(); fillNums(); refresh(); return; }
    const act = t.closest("[data-act]");
    if (act) {
      const a = act.dataset.act;
      if (a === "share") share(); else if (a === "print") printAll(); else if (a === "save") saveCalc();
      else if (a === "planOpen") openPlan();
      else if (a === "planOff") { S.usePlan = "0"; save(); refresh(); }
      else if (a === "planOn") { applyPlan(S.plan); }
      else if (a === "rsDetail") { DETAIL_KEYS.forEach(k => S[k] = DEF[k]); save(); fillNums(); refresh(); }
      else if (a === "csv") csv(); else if (a === "clear" && confirm("Xóa tất cả bản đã lưu?")) { saved = []; store.set("luu", saved); renderLuu(); }
      return;
    }
    const op = t.closest("[data-open]");
    if (op) { const x = saved.find(s => String(s.id) === op.dataset.open); if (x) { S = Object.assign({}, DEF, x.S); S.ov = Object.assign({}, x.S.ov || {}); save(); fillNums(); refresh(); showPage("kq"); } return; }
    const del = t.closest("[data-del]");
    if (del && confirm("Xóa bản này?")) { saved = saved.filter(s => String(s.id) !== del.dataset.del); store.set("luu", saved); renderLuu(); }
  });

  document.addEventListener("input", e => {
    const i = e.target;
    if (i.dataset.n) { S[i.dataset.n] = i.value; save(); refresh(); }
    else if (i.dataset.t) { S[i.dataset.t] = i.value; save(); }
    else if (i.dataset.ov) { const n = parseFloat(i.value); if (n > 0) S.ov[i.dataset.ov] = n; else delete S.ov[i.dataset.ov]; save(); refresh(); }
    else if (i.dataset.k && i.closest("#p-gia")) { const n = parseFloat(i.value); if (n >= 0) user[i.dataset.k] = n; else delete user[i.dataset.k]; store.set("gia", user); refresh(); }
    else if (i.dataset.h) { const n = parseFloat(i.value); if (n >= .5 && n <= 2) { heso[i.dataset.h] = n; store.set("heso", heso); refresh(); } }
    else if (i.id === "sTen" || i.id === "sDt" || i.id === "sDc") { shop[{ sTen: "ten", sDt: "dt", sDc: "dc" }[i.id]] = i.value; store.set("shop", shop); head(); }
    else if (i.id === "gSearch") { const q = i.value.trim().toLowerCase(); document.querySelectorAll("#p-gia .price").forEach(d => d.style.display = !q || d.dataset.name.includes(q) ? "" : "none"); }
  });
  document.addEventListener("change", e => {
    const i = e.target;
    if (i.dataset.n) { const v = cur(); S[i.dataset.n] = v[i.dataset.n]; i.value = S[i.dataset.n]; save(); refresh(); }
    else if (i.tagName === "SELECT" && i.dataset.ov) { if (i.value) S.ov[i.dataset.ov] = +i.value; else delete S.ov[i.dataset.ov]; save(); refresh(); }
  });
  document.addEventListener("click", e => {
    if (e.target.id === "rsKC") { S.ov = {}; save(); refresh(); fillKC(); }
    if (e.target.id === "rsGia" && confirm("Xóa các giá và hệ số đã sửa trên máy này?")) { user = {}; heso = Object.assign({ thep: 1, bt: 1, xay: 1, nc: 1 }, FILE.heso || {}); store.del("gia"); store.del("heso"); fillGia(); refresh(); }
    if (e.target.id === "xuat") {
      const gia = {}; E.LIST.forEach(r => gia[r[0]] = priceOf(r[0]));
      dl("gia.js", "// Đơn giá, thông tin cửa hàng, hệ số hiệu chỉnh. Tải file này lên GitHub ghi đè file cũ.\nwindow.GIA_CUA_HANG=" + JSON.stringify({ shop, gia, heso }, null, 1) + ";\n", "text/javascript;charset=utf-8");
    }
  });
  const gp = $("p-gia"); gp.addEventListener("focusin", fillGiaSoon);
}
function fillGiaSoon() {}

/* ================= CÀI ĐẶT VÀO MÀN HÌNH CHÍNH ================= */
let deferred = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; showInstall(); });
function showInstall() {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const box = $("instHint");
  if (standalone) { box.innerHTML = ""; return; }
  if (deferred) box.innerHTML = `<button type="button" id="inst">Cài vào màn hình chính để dùng không cần mạng</button>`;
  else if (/iPhone|iPad|iPod/.test(navigator.userAgent)) box.innerHTML = `Trên iPhone: bấm nút Chia sẻ, chọn "Thêm vào MH chính" để dùng như ứng dụng.`;
  const b = $("inst"); if (b) b.onclick = async () => { deferred.prompt(); await deferred.userChoice; deferred = null; showInstall(); };
}

/* ================= KHỞI ĐỘNG ================= */
function applyHash() {
  if (!location.hash.startsWith("#d=")) return false;
  try {
    const d = JSON.parse(decodeURIComponent(location.hash.slice(3)));
    S = Object.assign({}, DEF, S, { ov: {} });
    Object.keys(d).forEach(k => { if (k in DEF && !PERSONAL.includes(k)) S[k] = d[k]; });
    if (d.ov && typeof d.ov === "object") S.ov = Object.assign({}, d.ov);
    save(); return true;
  } catch (e) { return false; }
}
function init() {
  const fromHash = applyHash();
  buildForm(); buildKC(); buildGia();
  bind(); head(); fillNums(); fillGia(); refresh(); showInstall();
  setMode(mode);
  window.addEventListener("hashchange", () => { if (applyHash()) { fillNums(); refresh(); showPage("kq"); } });
  if (fromHash) showPage("kq");
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
init();
})();
