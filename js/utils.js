/* ==========================================================
   utils.js - Các hàm nhỏ dùng chung
   Cần nạp SAU config.js và TRƯỚC main.js / admin.js
   ========================================================== */

/* ---------- 1. Định dạng giá ----------
   formatPrice(199000)  ->  "199.000đ"
   formatPrice(0) hoặc rỗng -> "Xem giá trên sàn"
*/
function formatPrice(price) {
    const number = Number(price);
    if (!number || number <= 0) {
        return "Xem giá trên sàn";
    }
    // toLocaleString("vi-VN") tự chèn dấu chấm ngăn cách hàng nghìn
    return number.toLocaleString("vi-VN") + "đ";
}

/* ---------- 2. Chuẩn hóa chữ để tìm kiếm ----------
   normalizeText("Tai Nghe Không Dây") -> "tai nghe khong day"
   Bỏ dấu + chuyển chữ thường, nên gõ có dấu hay không dấu đều tìm ra.
*/
function normalizeText(text) {
    return String(text || "")
        .toLowerCase()
        .normalize("NFD")                  // tách dấu ra khỏi chữ cái
        .replace(/[\u0300-\u036f]/g, "")   // xóa các dấu đã tách
        .replace(/đ/g, "d")                // "đ" không tách được nên xử lý riêng
        .trim();
}

/* ---------- 3. Tra cứu tên từ id ----------
   Sản phẩm lưu id (ví dụ "quan-jean"), hàm này đổi ra tên để hiển thị ("Quần jean").
*/
function getPlatformById(platformId) {
    return PLATFORMS.find(function (p) { return p.id === platformId; }) || null;
}

function getCategoryById(categoryId) {
    return CATEGORIES.find(function (c) { return c.id === categoryId; }) || null;
}

function getSubcategoryById(categoryId, subcategoryId) {
    const category = getCategoryById(categoryId);
    if (!category) return null;
    return category.children.find(function (s) { return s.id === subcategoryId; }) || null;
}

/* ---------- 4. Chống lỗi khi chèn chữ vào HTML ----------
   Nếu nhận xét có ký tự như < > " thì phải "thoát" chúng trước,
   nếu không trang có thể vỡ bố cục.
*/
function escapeHTML(text) {
    return String(text || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}