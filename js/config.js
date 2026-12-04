/* ==========================================================
   config.js - Cài đặt chung của website
   Trang chính (main.js) và trang admin (admin.js) đều đọc
   từ file này. Thêm/sửa danh mục hay nền tảng chỉ cần sửa ở đây.
   ========================================================== */

/* ---------- 1. Thông tin site ---------- */
const SITE_CONFIG = {
    name: "Góc Review",
    tagline: "Đồ mình đã mua và dùng thật, thấy hợp thì bấm vào link nhé!",
    avatar: "images/anh.jpg",
    profile: [
        { icon: "📏", text: "Cao 1m70" },
        { icon: "⚖️", text: "Nặng 56kg" },
        { icon: "👕", text: "Mặc size L" }
    ]
};

/* ---------- 2. Nền tảng bán hàng ----------
   id         : mã ngắn, viết thường, không dấu (dùng trong products.js)
   name       : tên hiển thị trên nút lọc
   buttonText : chữ trên nút mua hàng của sản phẩm
*/
const PLATFORMS = [
    { id: "shopee", name: "Shopee",      buttonText: "Mua trên Shopee" },
    { id: "tiktok", name: "TikTok Shop", buttonText: "Mua trên TikTok" }
];

/* ---------- 3. Danh mục (2 cấp) ----------
   Mỗi danh mục cha có:
     id       : mã ngắn, viết thường, không dấu, nối bằng gạch ngang
     name     : tên hiển thị
     children : danh sách danh mục con (để [] nếu chưa chia con)
*/
const CATEGORIES = [
    {
        id: "quan-ao",
        name: "Quần áo",
        codePrefix: "A",
        children: [
            { id: "do-mua-dong",   name: "Đồ mùa đông" },
            { id: "do-mua-he",     name: "Đồ mùa hè" },
            { id: "quan-jean",     name: "Quần jean" },
            { id: "ao-thun-so-mi", name: "Áo thun / sơ mi" },
            { id: "vay-dam",       name: "Váy / đầm" },
            { id: "do-mac-nha",    name: "Đồ mặc nhà" }
        ]
    },
    {
        id: "noi-that",
        name: "Nội thất",
        codePrefix: "B",
        children: [
            { id: "ban",         name: "Bàn" },
            { id: "ghe",         name: "Ghế" },
            { id: "ke-tu",       name: "Kệ / tủ" },
            { id: "den-decor",   name: "Đèn & decor" }
        ]
    },
    {
        id: "cong-nghe",
        name: "Đồ công nghệ",
        codePrefix: "C",
        children: [
            { id: "tai-nghe-loa",       name: "Tai nghe / loa" },
            { id: "phu-kien-dien-thoai", name: "Phụ kiện điện thoại" },
            { id: "goc-lam-viec",       name: "Đồ cho góc làm việc" }
        ]
    },
    {
        id: "gia-dung",
        name: "Gia dụng",
        codePrefix: "E",
        children: [
            { id: "nha-bep",   name: "Nhà bếp" },
            { id: "don-dep",   name: "Dọn dẹp" },
            { id: "tien-ich",  name: "Đồ tiện ích" }
        ]
    },
    {
        id: "phu-kien",
        name: "Phụ kiện",
        codePrefix: "F",
        children: [
            { id: "tui-vi",     name: "Túi / ví" },
            { id: "giay-dep",   name: "Giày dép" },
            { id: "trang-suc",  name: "Trang sức" }
        ]
    },
    {
        id: "doi-song",
        name: "Đời sống",
        codePrefix: "D",
        children: []
    }
];