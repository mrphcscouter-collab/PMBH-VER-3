// Đơn giá, thông tin cửa hàng, hệ số hiệu chỉnh. Cập nhật tham khảo 12/2026 cho khu vực Cần Thơ, đồng bằng sông Cửu Long.
// Cách cập nhật: mở phần mềm > "Dành cho cửa hàng, kỹ sư" > thẻ "Đơn giá" > sửa > "Tải file gia.js" > tải lên GitHub ghi đè file này.
// Chỉ liệt kê giá khác mặc định. Giá nào không có ở đây thì dùng giá mặc định trong engine.js.
window.GIA_CUA_HANG={
 shop:{ten:"",dt:"",dc:"Ấp Mang Cá, xã Đại Hải, TP. Cần Thơ"},
 ghichu:"Giá vật tư là giá tham khảo khu vực Cần Thơ, cập nhật 12/2026, có thể chênh theo cửa hàng và khoảng cách vận chuyển.",
 gia:{
  // Thép: khoảng 13.800 đ/kg thép cây (đối chiếu báo giá thép miền Nam đầu 12/2026), thép cuộn Ø6, Ø8 cao hơn
  t6:15000, t8:15000, t10:100000, t12:143000, t14:195000, t16:255000, t18:322000,
  // Cát: mức bán lẻ Cần Thơ đã tăng so với 2023 do thiếu cát sông
  cv:480000, cx:380000, cl:320000
 },
 heso:{}
};
