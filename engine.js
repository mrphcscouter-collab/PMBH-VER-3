/* Lõi tính dự toán sơ bộ nhà ở thấp tầng. Không phụ thuộc giao diện, chạy được cả trong trình duyệt và Node. */
(function (g) {
"use strict";

/* ================= ĐƠN GIÁ MẶC ĐỊNH =================
   [khóa, tên, đơn vị, giá, nhân theo "mức trang bị" (1/0), nhóm] */
const GROUPS = ["Xi măng, cát, đá, gạch", "Thép, phụ liệu kết cấu", "Móng đặc biệt", "Mái", "Gạch lát, sơn, la phông", "Cửa", "Điện", "Nước, thiết bị vệ sinh", "Nhân công, chi phí khác"];
const LIST = [
["xm","Xi măng PCB40","bao 50kg",90000,0,0],["cv","Cát vàng (đổ bê tông)","m³",500000,0,0],["cx","Cát xây tô","m³",400000,0,0],["cl","Cát san lấp","m³",300000,0,0],
["d12","Đá 1×2","m³",450000,0,0],["d46","Đá 4×6","m³",380000,0,0],["go","Gạch ống 8×8×18","viên",1300,0,0],["gt","Gạch thẻ 4×8×18","viên",1300,0,0],
["t6","Thép Ø6","kg",15500,0,1],["t8","Thép Ø8","kg",15500,0,1],["t10","Thép Ø10","cây 11,7m",105000,0,1],["t12","Thép Ø12","cây 11,7m",150000,0,1],["t14","Thép Ø14","cây 11,7m",205000,0,1],["t16","Thép Ø16","cây 11,7m",268000,0,1],["t18","Thép Ø18","cây 11,7m",340000,0,1],
["kem","Kẽm buộc","kg",25000,0,1],["dinh","Đinh các loại","kg",25000,0,1],["copha","Cốp pha (thuê, hao hụt)","m²",60000,0,1],["dao","Đào, đắp đất móng","m³",150000,0,1],
["cu","Cừ tràm 4m","cây",35000,0,2],["coc","Cọc BTCT 200×200","m",190000,0,2],["epcoc","Công ép cọc","m",60000,0,2],
["ton","Tôn lạnh màu","m²",135000,0,3],["ngoi","Ngói lợp","viên",17000,0,3],["noc","Ngói nóc","viên",30000,0,3],["xg","Xà gồ thép hộp mạ 40×80","cây 6m",190000,0,3],["keo","Kèo thép hộp mạ 50×100","cây 6m",300000,0,3],["lito","Li tô thép hộp mạ 25×25","cây 6m",75000,0,3],["pk","Úp nóc, diềm, máng xối","m",75000,0,3],["vit","Vít bắn mái","con",600,0,3],["ct","Chống thấm","kg",70000,0,3],
["g60","Gạch lát 60×60","m²",170000,1,4],["g80","Gạch lát 80×80","m²",240000,1,4],["g50","Gạch lát 50×50","m²",125000,1,4],["gwn","Gạch nền WC chống trượt","m²",130000,1,4],["gop","Gạch ốp tường WC, bếp","m²",150000,1,4],["keog","Keo dán gạch","bao 25kg",160000,0,4],["ron","Keo chà ron","kg",25000,0,4],
["bot","Bột trét tường","bao 40kg",320000,1,4],["lot","Sơn lót","thùng 18L",1300000,1,4],["snt","Sơn phủ trong nhà","thùng 18L",1200000,1,4],["sng","Sơn phủ ngoài trời","thùng 18L",2100000,1,4],
["tc","La phông thạch cao (trọn công)","m²",175000,0,4],["pvc","La phông nhựa PVC (trọn công)","m²",140000,0,4],
["nhom","Cửa nhôm kính","m²",1500000,1,5],["sat","Cửa sắt kính","m²",1300000,1,5],["go_","Cửa gỗ","m²",2600000,1,5],["cwc","Cửa WC nhôm","bộ",1300000,0,5],["khungbv","Khung sắt bảo vệ cửa sổ","m²",450000,0,5],
["den","Bóng đèn LED","cái",80000,1,6],["oc","Ổ cắm đôi","cái",65000,1,6],["cta","Công tắc","cái",30000,1,6],["mat","Mặt + đế âm","bộ",20000,0,6],["quat","Quạt","cái",550000,1,6],["cb","CB (aptomat)","cái",110000,1,6],["tu","Tủ điện","cái",250000,0,6],
["d15","Dây điện 1,5mm²","cuộn 100m",650000,0,6],["d25","Dây điện 2,5mm²","cuộn 100m",1050000,0,6],["d60","Dây điện 6mm² (nguồn)","m",25000,0,6],["ong","Ống luồn dây","m",6000,0,6],
["cau","Bàn cầu","bộ",2200000,1,7],["lava","Lavabo + vòi","bộ",900000,1,7],["sen","Sen tắm","bộ",450000,1,7],["xit","Vòi xịt + vòi hồ","bộ",250000,1,7],["guong","Gương + kệ","bộ",300000,1,7],["pheu","Phễu thu sàn","cái",90000,1,7],["chau","Chậu rửa chén + vòi","bộ",1400000,1,7],["bon","Bồn nước inox 1000L","cái",3200000,0,7],
["p21","Ống PVC Ø21","cây 4m",35000,0,7],["p27","Ống PVC Ø27","cây 4m",50000,0,7],["p34","Ống PVC Ø34","cây 4m",70000,0,7],["p60","Ống PVC Ø60","cây 4m",130000,0,7],["p90","Ống PVC Ø90","cây 4m",200000,0,7],["p114","Ống PVC Ø114","cây 4m",300000,0,7],["phukien","Co, tê, van, keo dán","bộ/WC",600000,0,7],
["nct","Nhân công phần thô (móng, khung, xây, mái)","m² quy đổi",700000,0,8],["nch","Nhân công hoàn thiện (tô, lát, sơn, điện nước)","m² sàn",550000,0,8],["khac","Vận chuyển, điện nước thi công, phát sinh","%",5,0,8]
];
const P = {};
LIST.forEach((r, i) => { P[r[0]] = { n: r[1], u: r[2], p: r[3], m: r[4], g: r[5], i }; });

const KGM = { 6: .222, 8: .395, 10: .617, 12: .888, 14: 1.208, 16: 1.578, 18: 1.998 };

/* ================= LÀM SẠCH DỮ LIỆU ================= */
const LIM = { W: [3, 20, 5], L: [4, 40, 16], hien: [0, 5, 1.5], H: [2.7, 5, 3.6], nen: [0, 2, .45], pk: [0, 3, 1], pn: [0, 10, 2], pb: [0, 2, 1], pt: [0, 2, 0], wc: [0, 6, 1], hh: [0, 15, 5] };
const INT = ["pk", "pn", "pb", "pt", "wc"];
const ENUM = {
  tang: ["1", "1.5", "2"], kieu: ["ong", "thai", "nhat", "hop", "bang"], mai: ["ton", "ngoi", "btngoi", "bt"],
  mong: ["auto", "don", "cu", "bang", "coc"], dat: ["tot", "yeu", "rat"], tuong: ["10", "20"], gach: ["g60", "g80", "g50"],
  tran: ["tc", "pvc", "no"], son: ["ba", "son", "no"], cua: ["nhom", "sat", "go"], cuaC: ["2", "4"], muc: ["0.85", "1", "1.35"], kc: ["khung", "tuong"], mac: ["200", "250"]
};
const ENUM_DEF = { tang: "1", kieu: "ong", mai: "ton", mong: "auto", dat: "tot", tuong: "10", gach: "g60", tran: "tc", son: "ba", cua: "nhom", cuaC: "4", muc: "1", kc: "khung", mac: "200" };
const MAI_OK = { ong: ["ton", "ngoi", "btngoi"], thai: ["ngoi", "ton", "btngoi"], nhat: ["ngoi", "ton", "btngoi"], hop: ["ton", "bt"], bang: ["bt"] };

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

/* ================= HÌNH HỌC, TẢI TRỌNG, KÍCH THƯỚC SƠ BỘ ================= */
function geom(v, noOv) {
  const ov = noOv ? {} : (v.ov || {});
  const pick = (k, a) => (ov[k] > 0 ? +ov[k] : a);
  const W = v.W, L = v.L, hien = v.hien, tang = +v.tang, tl = v.kc === "tuong";
  const mong = pickMong(v);
  const stepX = pick("nx", W <= 5.5 ? W : 4), stepY = pick("ny", 4);
  const nx = Math.max(2, Math.ceil(W / stepX - .01) + 1), ny = Math.max(2, Math.ceil(L / stepY - .01) + 1);
  const aX = W / (nx - 1), aY = L / (ny - 1);
  const nCol = nx * ny + (hien > 0 ? nx : 0);
  const grid = nx * L + ny * W + (hien > 0 ? W + nx * hien : 0);
  const gm = nx * L + ny * W;

  // Tải trọng sơ bộ (T/m² mặt bằng, đã gồm tường, nền, mái, hoạt tải)
  const roofW = { ton: .15, ngoi: .45, btngoi: .85, bt: .75 }[v.mai];
  const q = .55 + roofW + (tang === 2 ? 1.15 : tang === 1.5 ? .5 : 0);
  const tribX = nx > 2 ? aX : aX / 2, tribY = ny > 2 ? aY : aY / 2;
  const N = q * tribX * tribY * 1.1;              // lực dọc cột tới hạn (T)
  const QA = { tot: { don: 12, cu: 12, bang: 12, coc: 12 }, yeu: { don: 6, cu: 9, bang: 6, coc: 6 }, rat: { don: 3, cu: 6, bang: 3, coc: 3 } };
  const qa = QA[v.dat][mong];                      // sức chịu tải dùng tính (T/m²)

  const sau = pick("sau", mong === "don" || mong === "cu" ? 1.2 : 1.0);
  // móng đơn / móng cừ
  const B = pick("mb", Math.min(2.2, Math.max(.8, Math.ceil(Math.sqrt(1.1 * N / qa) * 10 - 1e-9) / 10)));
  // móng băng
  const Pl = q * Math.min(W, 6) / 2 + .7;
  const bbMin = v.dat === "tot" ? .6 : v.dat === "yeu" ? .8 : 1;
  const bb = pick("mb", Math.min(1.8, Math.max(bbMin, Math.ceil(1.1 * Pl / qa * 10 - 1e-9) / 10)));
  // cọc
  const cocN = Math.round(pick("cocN", Math.max(2, Math.ceil(1.1 * N / 25))));
  const cocL = pick("cocL", v.dat === "rat" ? 12 : v.dat === "yeu" ? 9 : 6);
  const capW = cocN <= 2 ? .6 : 1.2, capB = cocN <= 4 ? 1.2 : cocN <= 6 ? 1.8 : 2.4;

  const sizeRef = mong === "bang" ? bb : mong === "coc" ? 1.2 : B;
  const mh = pick("mh", mong === "bang" ? (bb <= 1 ? .2 : .25) : mong === "coc" ? .5 : (B <= 1.2 ? .25 : B <= 1.7 ? .3 : .35));
  const mphi = Math.round(pick("mphi", mong === "coc" ? 12 : sizeRef <= 1.2 ? 10 : sizeRef <= 1.7 ? 12 : 14));
  const ma = pick("ma", 150);

  // cột
  const Rb = v.mac === "250" ? 1150 : 850;
  const Ac = 1.15 * N / (.65 * Rb);
  const cb = pick("cb", 200);
  const ch = pick("ch", Math.min(400, Math.max(200, Math.ceil(Ac / (cb / 1000) * 1000 / 50) * 50)));
  const cphi = Math.round(pick("cphi", tl && tang === 1 ? 10 : tang === 2 ? (ch >= 300 ? 18 : 16) : tang === 1.5 ? 14 : 12));
  const cn = Math.round(pick("cn", ch >= 350 ? 6 : 4));
  const cd = Math.round(pick("cd", 6)), cs = pick("cs", 150);
  // đà kiềng / giằng
  const kb = pick("kb", 200), kh = pick("kh", tl ? 200 : (Math.max(aX, aY) > 4.5 ? 350 : 300));
  const kn = Math.round(pick("kn", 4)), kphi = Math.round(pick("kphi", tang === 2 ? 14 : 12)), kd = Math.round(pick("kd", 6)), ks = pick("ks", 150);
  const rb = pick("rb", tl ? 100 : 200), rh = pick("rh", 200), rn = Math.round(pick("rn", 4)), rphi = Math.round(pick("rphi", tl ? 10 : 12)), rd = Math.round(pick("rd", 6)), rs = pick("rs", 200);
  // dầm sàn, sàn
  const span = Math.max(aX, aY);
  const fb = pick("fb", 200), fh = pick("fh", Math.min(500, Math.max(300, Math.ceil(span * 1000 / 12 / 50) * 50)));
  const fn = Math.round(pick("fn", 4)), fphi = Math.round(pick("fphi", span <= 3.5 ? 14 : 16));
  const st = pick("st", span <= 3.5 ? 100 : 120), sphi = Math.round(pick("sphi", 8)), sa = pick("sa", 150);

  return { mong, nx: stepX, ny: stepY, nxN: nx, nyN: ny, aX, aY, nCol, grid, gm, q, N, qa, sau, B, bb, mb: mong === "bang" ? bb : B, Pl, cocN, cocL, capW, capB, mh, mphi, ma, Ac,
    cb, ch, cn, cphi, cd, cs, kb, kh, kn, kphi, kd, ks, rb, rh, rn, rphi, rd, rs, fb, fh, fn, fphi, st, sphi, sa, span, tl };
}

/* ================= TÍNH KHỐI LƯỢNG VÀ TIỀN ================= */
const SEC = [["mong", "Móng và nền"], ["kc", "Khung kết cấu, sàn"], ["xay", "Xây, tô"], ["mai", "Mái"], ["ht", "Hoàn thiện: gạch, sơn, la phông"], ["cua", "Cửa đi, cửa sổ"], ["dien", "Điện"], ["nuoc", "Nước và thiết bị vệ sinh"], ["cong", "Nhân công, chi phí khác"]];
const COARSE = ["cv", "cx", "cl", "d12", "d46", "dao"];
const STEEL_KEYS = ["t6", "t8", "t10", "t12", "t14", "t16", "t18"];

function calc(v, opt) {
  opt = opt || {};
  const price = opt.price || (k => P[k].p);
  const hs = Object.assign({ thep: 1, bt: 1, xay: 1, nc: 1 }, opt.heso || {});
  const G = geom(v);
  const W = v.W, L = v.L, Hh = v.H, hien = v.hien, tang = +v.tang, wc = v.wc;
  const A = W * L, Ah = W * hien, up = tang === 2 ? A : tang === 1.5 ? A * .4 : 0, floors = tang === 2 ? 2 : 1;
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
  // cấu kiện thanh: len (m), b×h (mm), n thanh chủ Ø phi, đai Ø d bước sp (mm), pcs đoạn, ext (m neo/móc mỗi đoạn)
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
  add("mong", "cl", (A + Ah) * v.nen * 1.2);
  lot("mong", (A + Ah) * .08);
  add("mong", "gt", W * v.nen * 150);
  if (wc) {
    const cT = comp("Hầm tự hoại", "mong");
    conc(cT, .6); rebar(cT, 8, 60); vua("mong", .7); add("mong", "gt", 1100); add("mong", "dao", 8);
  }

  /* ---- Khung ---- */
  const below = Math.max(.3, G.sau - G.mh + v.nen);
  member(comp("Cột", "kc"), G.nCol * (below + Hh * floors), G.cb, G.ch, G.cn, G.cphi, G.cd, G.cs, G.nCol, .8);
  const ov = v.kieu === "thai" ? .8 : v.kieu === "nhat" ? .7 : v.kieu === "hop" ? 0 : .3;
  const plan = (W + 2 * ov) * (L + hien + 2 * ov);
  const slabOf = (nameBeam, nameSlab, area, beamLen) => {
    const cB = comp(nameBeam, "kc"), cS = comp(nameSlab, "kc");
    member(cB, beamLen, G.fb, G.fh, G.fn, G.fphi, 6, 150, Math.max(1, Math.round(beamLen / 4)), .5);
    conc(cS, area * G.st / 1000);
    rebar(cS, G.sphi, area * 2 / (G.sa / 1000) * 1.3);
    formw(cS, area);
  };
  if (!roofBT) member(comp("Giằng mái", "kc"), G.grid, G.rb, G.rh, G.rn, G.rphi, G.rd, G.rs, Math.round(G.grid / 4), .5);
  if (up > 0) slabOf("Dầm sàn tầng", "Sàn tầng", up, G.gm * (tang === 2 ? 1 : .4));
  if (roofBT) {
    const area = v.mai === "bt" ? A + Ah : plan;
    const bl = G.gm + (v.mai === "bt" && hien > 0 ? W + G.nxN * hien : 0);
    slabOf("Dầm mái", "Sàn mái", area, bl * (v.mai === "bt" ? 1 : .8));
  }
  if (tang >= 1.5) {
    const cL = comp("Cầu thang", "kc"), big = tang === 2;
    conc(cL, big ? 1.4 : .8); rebar(cL, 10, big ? 190 : 110); rebar(cL, 14, big ? 60 : 30); add("kc", "gt", big ? 500 : 300);
  }

  /* ---- Cửa ---- */
  const cs = v.pk * 2 + v.pn + v.pb + v.pt;
  const dPhong = v.pn + v.pt;
  const aMain = (v.cuaC === "4" ? Math.min(W * .55, 2.4) : 1.4) * 2.7;
  const aD = dPhong * .9 * 2.2 + 1.98, aS = cs * 1.68, openA = aMain + aD + aS + wc * 1.47;
  add("cua", v.cua === "go" ? "go_" : v.cua, aMain + aD + aS);
  add("cua", "cwc", wc); add("cua", "khungbv", aS);
  const cLt = comp("Lanh tô cửa", "kc");
  { const len = (cs + dPhong + 2 + wc) * 1.8; conc(cLt, len * .1 * .1); rebar(cLt, 10, len * 2); rebar(cLt, 6, len * 1.5); }

  /* ---- Xây, tô ---- */
  const Ht = Hh * floors, peri = 2 * (W + L);
  const inner = (v.pn * 5.5 + wc * 3.5 + v.pt * 3 + v.pb * W * .5) * Hh;
  const deg = { ong: 10, thai: 35, nhat: 25, hop: 6, bang: 0 }[v.kieu];
  const ang = (v.mai === "ton" ? deg : Math.max(deg, 25)) * Math.PI / 180;
  const gable = roofBT ? 0 : v.kieu === "ong" ? W * (W / 2 * Math.tan(ang)) : v.kieu === "nhat" ? W * (W / 2 * Math.tan(ang)) * .4 : 0;
  const para = v.kieu === "hop" ? (2 * L + W) * .8 + W * 1.2 : v.mai === "bt" ? peri * .6 : 0;
  const ext = Math.max(0, peri * Ht + gable + para - openA * .7);
  const inn = Math.max(0, inner - openA * .3);
  const w20 = v.tuong === "20" ? ext : 0, w10 = (v.tuong === "20" ? 0 : ext) + inn;
  add("xay", "go", (w10 * 58 + w20 * 116) * 1.03 * hs.xay);
  vua("xay", w10 * .017 + w20 * .045);
  const trIn = ext - gable - para + 2 * inn, trOut = ext + para, trBT = up + (v.mai === "bt" ? A + Ah : 0);
  vua("xay", (Math.max(0, trIn) + trOut + trBT + G.nCol * Hh * .3) * .017);

  /* ---- Mái ---- */
  if (v.mai === "bt") { add("mai", "ct", (A + Ah) * 1.5); vua("mai", (A + Ah) * .03); }
  else {
    const S = plan / Math.cos(ang) * (v.kieu === "thai" ? 1.1 : 1);
    const ridge = (L + hien) * (v.kieu === "thai" || v.kieu === "nhat" ? 1.6 : 1);
    if (v.mai === "ton") {
      add("mai", "ton", S * 1.08); add("mai", "xg", S / 1.1 * 1.08 / 6);
      add("mai", "keo", (G.nyN * W / Math.cos(ang) * (G.tl ? .6 : 1.1)) / 6);
      add("mai", "vit", S * 5); add("mai", "pk", ridge + 2 * W + (v.kieu === "hop" ? L : 0));
    } else {
      add("mai", "ngoi", S * 10 * 1.05); add("mai", "noc", ridge * 3.3); add("mai", "pk", W * 2);
      if (v.mai === "ngoi") { add("mai", "keo", S * .6 / 6); add("mai", "xg", S * 1.4 / 6); add("mai", "lito", S * 3.2 * 1.05 / 6); add("mai", "vit", S * 14); }
      else { vua("mai", S * .025); add("mai", "ct", S * 1.2); }
    }
  }

  /* ---- Hoàn thiện ---- */
  const floorA = A + Ah + up, wcF = wc * 3.5, wcW = wc * (7.4 * 2.4 - 1.5), bep = v.pb * 4;
  add("ht", v.gach, Math.max(0, floorA - wcF) * 1.07); add("ht", "gwn", wcF * 1.07); add("ht", "gop", (wcW + bep) * 1.07);
  vua("ht", floorA * .03); add("ht", "xm", floorA * 1.5 / 50);
  add("ht", "keog", (wcW + bep) * 5 / 25); add("ht", "ron", (floorA + wcW) * .2); add("ht", "ct", wcF * 3);
  if (v.son !== "no") {
    const si = Math.max(0, trIn - wcW) + trBT, so = trOut;
    if (v.son === "ba") add("ht", "bot", (si + so) * 1.2 / 40);
    add("ht", "lot", (si + so) / 10 / 18); add("ht", "snt", si / 5 / 18); add("ht", "sng", so / 5 / 18);
  }
  const tranA = v.tran === "no" || roofBT ? 0 : A - up;
  if (tranA > 0) add("ht", v.tran, tranA * 1.05);

  /* ---- Điện ---- */
  const nDen = v.pk * 6 + v.pn * 2 + v.pb * 3 + v.pt * 2 + wc + (hien > 0 ? 3 : 1);
  const nOc = v.pk * 4 + v.pn * 3 + v.pb * 4 + v.pt * 2;
  const nCta = v.pk * 3 + v.pn * 2 + v.pb * 2 + v.pt + wc * 2 + 2;
  add("dien", "den", nDen); add("dien", "oc", nOc); add("dien", "cta", nCta); add("dien", "mat", nOc + Math.ceil(nCta / 2));
  add("dien", "quat", v.pk * 2 + v.pn + v.pb); add("dien", "cb", 2 + v.pn + v.pb + (wc ? 1 : 0)); add("dien", "tu", 1);
  const fa = A + up;
  add("dien", "d15", fa * 2.2 / 100); add("dien", "d25", fa * 1.8 / 100); add("dien", "d60", 25); add("dien", "ong", fa * 1.6);

  /* ---- Nước ---- */
  if (wc) { ["cau", "lava", "sen", "xit", "guong", "pheu"].forEach(k => add("nuoc", k, wc)); add("nuoc", "phukien", wc); }
  add("nuoc", "chau", v.pb); add("nuoc", "bon", 1); add("nuoc", "pheu", 1);
  add("nuoc", "p21", (8 + 8 * wc + 4 * v.pb) / 4); add("nuoc", "p27", (20 + 6 * wc) / 4); add("nuoc", "p34", 12 / 4);
  add("nuoc", "p60", (8 + 4 * wc + 4 * v.pb) / 4); add("nuoc", "p90", (L + 8) / 4); if (wc) add("nuoc", "p114", (8 + 4 * wc) / 4);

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
  const secs = []; let sum = 0;
  for (const [id, name] of SEC) {
    const rows = []; let t = 0;
    for (const k in items[id]) {
      let q = items[id][k];
      if (STEEL_KEYS.includes(k)) q = Math.round(q * 10) / 10;
      else if (COARSE.includes(k)) q = Math.ceil(q * 10 - 1e-6) / 10;
      else q = Math.ceil(q - 1e-6);
      if (k === "go" || k === "gt") q = Math.ceil(q / 100) * 100;
      const labor = k === "nct" || k === "nch";
      const pr = price(k) * (P[k].m ? +v.muc : 1) * (labor ? hs.nc : 1);
      rows.push({ k, n: P[k].n, u: P[k].u, q, pr, tt: q * pr });
      t += q * pr;
    }
    rows.sort((x, y) => P[x.k].i - P[y.k].i);
    secs.push({ id, name, rows, t }); sum += t;
  }
  const other = sum * price("khac") / 100;
  const cong = secs[secs.length - 1];
  cong.rows.push({ k: "khac", n: P.khac.n, u: "%", q: price("khac"), pr: null, tt: other });
  cong.t += other; sum += other;

  const rowOf = k => { let r = null; cong.rows.forEach(x => { if (x.k === k) r = x; }); return r; };
  const labT = rowOf("nct") ? rowOf("nct").tt : 0, labH = rowOf("nch") ? rowOf("nch").tt : 0;
  const matSum = sum - labT - labH - other;

  /* ---- Giai đoạn chi trả ---- */
  const sec = id => secs.find(s => s.id === id).t;
  const wsum = qdMong + qdKhung + qdMai || 1;
  const raw = [
    { name: "1. Móng, nền, hầm tự hoại", t: sec("mong") + labT * qdMong / wsum, tip: "Chuẩn bị tiền đầu tiên, trả theo từng đợt đổ bê tông." },
    { name: "2. Cột, dầm, sàn, xây tường, tô", t: sec("kc") + sec("xay") + labT * qdKhung / wsum, tip: "Giai đoạn dài nhất, nên đặt vật tư theo từng đợt để tránh hao." },
    { name: "3. Lợp mái", t: sec("mai") + labT * qdMai / wsum, tip: "Làm nhanh, nên lợp trước mùa mưa." },
    { name: "4. Hoàn thiện: gạch, sơn, cửa, điện, nước", t: sec("ht") + sec("cua") + sec("dien") + sec("nuoc") + labH, tip: "Khoản dễ phát sinh nhất: gạch, thiết bị, cửa thường đổi theo ý chủ nhà." }
  ];
  const k = other / (sum - other || 1);
  const stages = raw.map(s => ({ name: s.name, t: s.t * (1 + k), tip: s.tip }));
  stages.forEach(s => s.pct = s.t / sum * 100);

  /* ---- Vật tư chính ---- */
  const tot = key => { let q = 0; secs.forEach(s => s.rows.forEach(r => { if (r.k === key) q += r.q; })); return q; };
  const main = ["xm", "cv", "cx", "cl", "d12", "d46", "go", "gt", "t6", "t8", "t10", "t12", "t14", "t16", "t18"].map(key => {
    let q = tot(key);
    if (STEEL_KEYS.includes(key)) q = +key.slice(1) < 10 ? Math.ceil(q - 1e-6) : Math.ceil(q - 1e-6);
    else if (COARSE.includes(key)) q = Math.round(q * 10) / 10;
    return { k: key, n: P[key].n, u: P[key].u, q };
  }).filter(r => r.q > 0);

  return { secs, sum, main, stages, comps: compOrder.map(n => comps[n]), geo: G, A, Ah, up, floorSum: A + up,
    kgAll, cfAll, btAll, steelByPhi, nCol: G.nCol, matSum, labSum: labT + labH, otherSum: other, roofBT };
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
  const cur = pickMong(v);
  const list = v.dat === "tot" ? ["don", "bang"] : v.dat === "yeu" ? ["cu", "bang", "coc"] : ["bang", "coc"];
  list.filter(m => m !== cur).forEach(m => tryV("Móng", "Đổi sang " + NAME.mong[m], { mong: m }));
  ["0.85", "1", "1.35"].filter(m => m !== v.muc).forEach(m => tryV("Mức trang bị", "Chọn " + NAME.muc[m], { muc: m }));
  tryV("Tường", "Đổi sang " + NAME.tuong[v.tuong === "10" ? "20" : "10"], { tuong: v.tuong === "10" ? "20" : "10" });
  ["nhom", "sat", "go"].filter(m => m !== v.cua).forEach(m => tryV("Cửa", "Đổi sang " + NAME.cua[m], { cua: m }));
  if (v.tran !== "no" && !(v.mai === "bt" || v.mai === "btngoi")) tryV("La phông", "Bỏ la phông", { tran: "no" });
  if (v.son === "ba") tryV("Sơn", "Không bả matit", { son: "son" });
  return out;
}

/* ================= LỜI KHUYÊN ================= */
function advise(v, r) {
  const out = [], G = r.geo;
  const need = (v.pk * 16 + v.pn * 10 + v.pb * 12 + v.pt * 5 + v.wc * 3.5) * 1.1;
  const use = r.floorSum * .88;
  if (need > use * 1.05) out.push({ lv: "bad", t: `Nhà hơi chật: ${v.pk} khách, ${v.pn} ngủ, ${v.pb} bếp, ${v.pt} thờ, ${v.wc} vệ sinh cần khoảng ${Math.round(need)} m² sử dụng, nhưng nhà chỉ có khoảng ${Math.round(use)} m². Nên tăng diện tích, thêm tầng hoặc bớt phòng.` });
  else if (need < use * .55 && r.floorSum > 40) out.push({ lv: "info", t: `Nhà còn dư khoảng ${Math.round(use - need)} m² so với số phòng đã chọn, có thể thêm phòng hoặc làm phòng rộng hơn.` });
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
  if (v.wc === 0) out.push({ lv: "info", t: "Chưa có nhà vệ sinh trong nhà. Nên có ít nhất 1 phòng." });
  if (+v.tang === 2 && v.tuong === "20") out.push({ lv: "info", t: "Nhà 2 tầng khung bê tông cốt thép chỉ cần tường 10 là đủ, tường 20 tốn thêm gạch và nhân công." });
  if (G.mong === "cu" && v.dat !== "tot" && +v.tang > 1) out.push({ lv: "warn", t: "Móng cừ tràm chỉ phù hợp nhà 1 tầng nhẹ." });
  if (!out.length) out.push({ lv: "ok", t: "Các lựa chọn hợp lý, chưa thấy điểm bất thường." });
  return out;
}

const E = { P, LIST, GROUPS, KGM, SEC, NAME, MAI_OK, ENUM, LIM, sanitize, pickMong, geom, calc, whatIf, advise, STEEL_KEYS };
if (typeof module !== "undefined" && module.exports) module.exports = E; else g.Engine = E;
})(typeof window !== "undefined" ? window : globalThis);
