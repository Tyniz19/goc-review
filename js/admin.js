/* ==========================================================
   admin.js - Trang quản lý sản phẩm
   Bước 10b: hiện danh sách, thống kê, tìm/lọc, mở/đóng form.
   ========================================================== */

/* ---------- 1. Dữ liệu và bộ lọc ----------
   items là bản làm việc của danh sách sản phẩm.
   Các bước sau sẽ thêm/sửa/xóa trên items rồi xuất ra file. */
const STORAGE_KEY = "shop-affiliate-draft-v1";

/* Đọc bản lưu tạm; lỗi hoặc không có thì dùng dữ liệu gốc */
function loadDraft() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : null;
    } catch (err) {
        return null;
    }
}

const draft = loadDraft();
let items = draft ? draft : PRODUCTS.slice();

const view = {
    platform: "all",
    category: "all",
    keyword: ""
};

/* ---------- 2. Phần tử HTML ---------- */
const $ = function (id) { return document.getElementById(id); };

const ui = {
    stats: $("admin-stats"),
    search: $("a-search"),
    platform: $("a-platform"),
    category: $("a-category"),
    rows: $("product-rows"),
    empty: $("admin-empty"),
    modal: $("modal"),
    modalTitle: $("modal-title"),
    btnAdd: $("btn-add"),
    btnClose: $("modal-close"),
    btnCancel: $("btn-cancel"),
    formEl: $("product-form"),
    formError: $("form-error"),
    btnExport: $("btn-export"),
    btnReset: $("btn-reset"),
    exportStatus: $("export-status"),
    exportModal: $("export-modal"),
    exportClose: $("export-close"),
    exportText: $("export-text"),
    btnCopy: $("btn-copy"),
    btnDownload: $("btn-download"),
    copyNote: $("copy-note")
};

const form = {
    code: $("f-code"),
    name: $("f-name"),
    category: $("f-category"),
    subcategory: $("f-subcategory"),
    platform: $("f-platform"),
    price: $("f-price"),
    size: $("f-size"),
    image: $("f-image"),
    review: $("f-review"),
    link: $("f-link"),
    featured: $("f-featured"),
    codeNote: $("code-note")
};

/* ---------- 3. Thống kê ---------- */
function renderStats() {
    const featured = items.filter(function (p) { return p.featured === true; }).length;
    let text = "Tổng " + items.length + " món · Nổi bật " + featured;

    PLATFORMS.forEach(function (pf) {
        const count = items.filter(function (p) { return p.platform === pf.id; }).length;
        text += " · " + pf.name + " " + count;
    });
    ui.stats.textContent = text;
}

/* ---------- 4. Lọc và vẽ bảng ---------- */
function getVisibleItems() {
    return items.filter(function (p) {
        if (view.platform !== "all" && p.platform !== view.platform) return false;
        if (view.category !== "all" && p.category !== view.category) return false;
        if (view.keyword) {
            const haystack = normalizeText(p.name + " " + p.code);
            if (haystack.indexOf(view.keyword) === -1) return false;
        }
        return true;
    });
}

function createRow(p) {
    const platform = getPlatformById(p.platform);
    const category = getCategoryById(p.category);
    const sub = getSubcategoryById(p.category, p.subcategory);

    let categoryText = category ? category.name : "(chưa có danh mục)";
    if (sub) categoryText += " › " + sub.name;

    const platformTag = platform
        ? '<span class="tag tag-' + platform.id + '">' + escapeHTML(platform.name) + "</span>"
        : "?";

    return '' +
        '<tr data-code="' + escapeHTML(p.code) + '">' +
          '<td><img class="thumb" loading="lazy" src="' + escapeHTML(p.image) + '" alt=""></td>' +
          '<td><strong>' + escapeHTML(p.code) + '</strong></td>' +
          '<td class="cell-name">' + escapeHTML(p.name) +
              '<div class="cell-sub">' + escapeHTML(categoryText) + '</div></td>' +
          '<td>' + platformTag + '</td>' +
          '<td>' + formatPrice(p.price) + '</td>' +
          '<td><button type="button" class="star-btn' + (p.featured ? " on" : "") +
              '" data-action="feature" title="Bật/tắt nổi bật">' +
              (p.featured ? "⭐" : "☆") + '</button></td>' +
          '<td class="cell-actions">' +
              '<button type="button" class="btn btn-small" data-action="edit">Sửa</button> ' +
              '<button type="button" class="btn btn-small btn-danger" data-action="delete">Xóa</button>' +
          '</td>' +
        '</tr>';
}

function renderTable() {
    const list = getVisibleItems();
    ui.rows.innerHTML = list.map(createRow).join("");
    ui.empty.hidden = list.length > 0;
}

function renderAll() {
    renderStats();
    renderTable();
    saveDraft();
    renderExportStatus();
}

/* ---------- Lưu tạm và trạng thái thay đổi ---------- */
function saveDraft() {
    try {
        if (isChanged()) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    } catch (err) {
        // Trình duyệt chặn lưu: bỏ qua, trang vẫn dùng bình thường
    }
}

/* Danh sách hiện tại có khác file products.js gốc không */
function isChanged() {
    return JSON.stringify(items) !== JSON.stringify(PRODUCTS);
}

function renderExportStatus() {
    if (isChanged()) {
        ui.exportStatus.textContent = "⚠ Có thay đổi chưa xuất. Bấm \"Xuất products.js\" để đưa lên web.";
        ui.exportStatus.classList.add("dirty");
    } else {
        ui.exportStatus.textContent = "Dữ liệu đang khớp với file products.js.";
        ui.exportStatus.classList.remove("dirty");
    }
}

/* ---------- 5. Ô lọc ở thanh công cụ ---------- */
function fillSelect(select, options) {
    select.innerHTML = options.map(function (o) {
        return '<option value="' + escapeHTML(o.id) + '">' + escapeHTML(o.name) + "</option>";
    }).join("");
}

function fillToolbar() {
    fillSelect(ui.platform, [{ id: "all", name: "Tất cả nền tảng" }].concat(PLATFORMS));
    fillSelect(ui.category, [{ id: "all", name: "Tất cả danh mục" }].concat(CATEGORIES));
}

ui.search.addEventListener("input", function () {
    view.keyword = normalizeText(ui.search.value);
    renderTable();
});

ui.platform.addEventListener("change", function () {
    view.platform = ui.platform.value;
    renderTable();
});

ui.category.addEventListener("change", function () {
    view.category = ui.category.value;
    renderTable();
});

/* ---------- 6. Ô chọn trong form (modal) ---------- */
function updateSubcategories() {
    const category = getCategoryById(form.category.value);

    if (!category || category.children.length === 0) {
        form.subcategory.innerHTML = '<option value="">(Không có danh mục con)</option>';
        form.subcategory.disabled = true;
        return;
    }
    fillSelect(form.subcategory, category.children);
    form.subcategory.disabled = false;
}

function fillFormSelects() {
    fillSelect(form.category, CATEGORIES);
    fillSelect(form.platform, PLATFORMS);
    updateSubcategories();
}

function showUsedCodes() {
    const codes = items.map(function (p) { return p.code; });
    form.codeNote.textContent = codes.length > 0
        ? "Mã đã dùng: " + codes.join(", ")
        : "Chưa có sản phẩm nào.";
}

form.category.addEventListener("change", updateSubcategories);

/* ---------- 7. Mở / đóng cửa sổ form ---------- */
/* Mở form ở chế độ THÊM MỚI */
function openModal() {
    editingCode = "";
    ui.modalTitle.textContent = "Thêm sản phẩm mới";
    resetForm();
    lastSuggested = suggestCode(form.category.value);
    form.code.value = lastSuggested;
    showUsedCodes();
    ui.modal.hidden = false;
    document.body.style.overflow = "hidden";
    form.code.focus();
}

/* Mở form ở chế độ SỬA: điền sẵn thông tin của món có mã `code` */
function openEditModal(code) {
    const p = findItem(code);
    if (!p) return;

    editingCode = p.code;
    ui.modalTitle.textContent = "Sửa sản phẩm " + p.code;
    resetForm();

    form.code.value = p.code;
    form.name.value = p.name;
    form.category.value = p.category;
    updateSubcategories();                 // nạp danh mục con theo danh mục vừa chọn
    form.subcategory.value = p.subcategory || "";
    form.platform.value = p.platform;
    form.price.value = p.price || 0;
    form.size.value = p.size || "";
    form.image.value = p.image;
    form.review.value = p.review;
    form.link.value = p.link;
    form.featured.checked = p.featured === true;

    lastSuggested = "";                    // đang sửa thì không tự đổi mã khi đổi danh mục
    showUsedCodes();
    ui.modal.hidden = false;
    document.body.style.overflow = "hidden";
    form.name.focus();
}

/* Tìm món theo mã */
function findItem(code) {
    return items.find(function (p) { return p.code === code; }) || null;
}

function closeModal() {
    ui.modal.hidden = true;
    document.body.style.overflow = "";
}

/* Đưa form về trạng thái trống */
function resetForm() {
    ui.formEl.reset();
    form.price.value = 0;
    updateSubcategories();
    clearErrors();
}

function clearErrors() {
    ui.formError.hidden = true;
    ui.formError.textContent = "";
    ui.formEl.querySelectorAll(".has-error").forEach(function (node) {
        node.classList.remove("has-error");
    });
}

/* ---------- Gợi ý mã tiếp theo ----------
   Ví dụ danh mục Quần áo (A), đã có A01, A02 -> gợi ý "A03". */
function suggestCode(categoryId) {
    const category = getCategoryById(categoryId);
    if (!category || !category.codePrefix) return "";

    const prefix = category.codePrefix;
    let max = 0;
    items.forEach(function (p) {
        if (p.code.indexOf(prefix) === 0) {
            const n = parseInt(p.code.slice(prefix.length), 10);
            if (!isNaN(n) && n > max) max = n;
        }
    });
    const next = max + 1;
    return prefix + (next < 10 ? "0" + next : String(next));
}

// Đổi danh mục thì gợi ý lại mã (chỉ khi ô mã đang trống hoặc đang là mã gợi ý cũ)
let lastSuggested = "";
// Mã của món đang sửa. Rỗng nghĩa là đang thêm mới.
let editingCode = "";
form.category.addEventListener("change", function () {
    if (form.code.value === "" || form.code.value === lastSuggested) {
        lastSuggested = suggestCode(form.category.value);
        form.code.value = lastSuggested;
    }
});

/* ---------- Kiểm tra dữ liệu form ----------
   Trả về danh sách lỗi; mỗi lỗi gồm nội dung và ô nhập cần tô đỏ. */
function validateForm() {
    const errors = [];
    const code = form.code.value.trim();
    const link = form.link.value.trim();
    const image = form.image.value.trim();

    function fail(message, field) { errors.push({ message: message, field: field }); }

    if (!code) {
        fail("Chưa nhập mã sản phẩm.", form.code);
    } else {
        // Trùng mã với món KHÁC (bỏ qua chính món đang sửa)
        const duplicated = items.some(function (p) {
            return p.code.toLowerCase() === code.toLowerCase() &&
                   p.code !== editingCode;
        });
        if (duplicated) fail("Mã " + code + " đã tồn tại, hãy chọn mã khác.", form.code);
    }

    if (!form.name.value.trim()) fail("Chưa nhập tên sản phẩm.", form.name);

    if (!image) {
        fail("Chưa nhập link ảnh.", form.image);
    } else if (!/^https?:\/\//i.test(image)) {
        fail("Link ảnh phải bắt đầu bằng http:// hoặc https://", form.image);
    }

    if (!form.review.value.trim()) fail("Chưa nhập nhận xét.", form.review);

    if (!link) {
        fail("Chưa nhập link affiliate.", form.link);
    } else if (!/^https?:\/\//i.test(link)) {
        fail("Link affiliate phải bắt đầu bằng http:// hoặc https://", form.link);
    }

    return errors;
}

/* ---------- Lưu sản phẩm mới ---------- */
function readForm() {
    return {
        code: form.code.value.trim(),
        featured: form.featured.checked,
        name: form.name.value.trim(),
        category: form.category.value,
        subcategory: form.subcategory.value,
        platform: form.platform.value,
        price: Math.max(0, Number(form.price.value) || 0),
        size: form.size.value.trim(),
        image: form.image.value.trim(),
        review: form.review.value.trim(),
        link: form.link.value.trim()
    };
}

ui.formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();

    const errors = validateForm();
    if (errors.length > 0) {
        ui.formError.innerHTML = errors.map(function (err) {
            return escapeHTML(err.message);
        }).join("<br>");
        ui.formError.hidden = false;
        errors.forEach(function (err) { err.field.classList.add("has-error"); });
        errors[0].field.focus();
        return;
    }

    const data = readForm();

    if (editingCode) {
        // SỬA: thay đúng món cũ, giữ nguyên vị trí trong danh sách
        const index = items.findIndex(function (p) { return p.code === editingCode; });
        if (index !== -1) items[index] = data;
    } else {
        // THÊM MỚI
        items.push(data);
    }

    renderAll();
    closeModal();
});

ui.btnCancel.addEventListener("click", closeModal);

ui.btnAdd.addEventListener("click", openModal);
ui.btnClose.addEventListener("click", closeModal);

// Bấm vào vùng tối bên ngoài hộp thì đóng
ui.modal.addEventListener("click", function (e) {
    if (e.target === ui.modal) closeModal();
});

// Nhấn phím Esc thì đóng
document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!ui.modal.hidden) closeModal();
    if (!ui.exportModal.hidden) closeExportModal();
});

/* ---------- Xử lý nút trên từng dòng ----------
   Dùng "ủy quyền sự kiện": chỉ gắn một lắng nghe lên cả bảng,
   rồi xem bạn bấm vào nút nào (data-action) của dòng nào (data-code).
   Cách này vẫn chạy đúng khi bảng được vẽ lại. */
ui.rows.addEventListener("click", function (e) {
    const target = e.target.closest("[data-action]");
    if (!target) return;

    const row = target.closest("tr");
    const code = row ? row.getAttribute("data-code") : "";
    const action = target.getAttribute("data-action");

    if (action === "edit") {
        openEditModal(code);
    } else if (action === "delete") {
        deleteItem(code);
    } else if (action === "feature") {
        toggleFeatured(code);
    }
});

function deleteItem(code) {
    const p = findItem(code);
    if (!p) return;

    if (!confirm('Xóa sản phẩm "' + p.code + " - " + p.name + '"?')) return;

    items = items.filter(function (x) { return x.code !== code; });
    renderAll();
}

function toggleFeatured(code) {
    const p = findItem(code);
    if (!p) return;

    p.featured = !p.featured;
    renderAll();
}

/* ---------- Xuất products.js ---------- */

/* Đặt chuỗi vào dấu nháy kép, tự xử lý \ " và xuống dòng */
function q(value) {
    return JSON.stringify(String(value == null ? "" : value));
}

/* Tạo khối { ... } cho một sản phẩm, thứ tự trường cố định */
function productToCode(p) {
    const lines = [];
    lines.push("        code: " + q(p.code));
    lines.push("        featured: " + (p.featured === true));
    lines.push("        name: " + q(p.name));
    lines.push("        category: " + q(p.category));
    lines.push("        subcategory: " + q(p.subcategory));
    lines.push("        platform: " + q(p.platform));
    lines.push("        price: " + (Number(p.price) || 0));
    if (p.size) lines.push("        size: " + q(p.size));
    lines.push("        image: " + q(p.image));
    lines.push("        review: " + q(p.review));
    lines.push("        link: " + q(p.link));
    return "    {\n" + lines.join(",\n") + "\n    }";
}

/* Tạo toàn bộ nội dung file products.js */
function buildProductsFile() {
    const header =
        "/* ==========================================================\n" +
        "   products.js - Danh sách sản phẩm\n" +
        "   File này được tạo bởi trang admin.html.\n" +
        "   Muốn sửa: mở admin.html, chỉnh, bấm Xuất rồi dán đè lên file này.\n" +
        "   ========================================================== */\n\n";

    const body = items.map(productToCode).join(",\n");
    return header + "const PRODUCTS = [\n" + body + "\n];\n";
}

function openExportModal() {
    ui.exportText.value = buildProductsFile();
    ui.copyNote.textContent = "";
    ui.exportModal.hidden = false;
    document.body.style.overflow = "hidden";
}

function closeExportModal() {
    ui.exportModal.hidden = true;
    document.body.style.overflow = "";
}

ui.btnExport.addEventListener("click", openExportModal);
ui.exportClose.addEventListener("click", closeExportModal);
ui.exportModal.addEventListener("click", function (e) {
    if (e.target === ui.exportModal) closeExportModal();
});

ui.btnCopy.addEventListener("click", function () {
    const text = ui.exportText.value;
    const done = function () { ui.copyNote.textContent = "Đã copy. Giờ dán đè vào data/products.js."; };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
            ui.exportText.select();
            document.execCommand("copy");
            done();
        });
    } else {
        ui.exportText.select();
        document.execCommand("copy");
        done();
    }
});

ui.btnDownload.addEventListener("click", function () {
    const blob = new Blob([ui.exportText.value], { type: "text/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "products.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    ui.copyNote.textContent = "Đã tải về. Chép file này đè vào thư mục data/.";
});

/* Hoàn tác: bỏ hết thay đổi chưa xuất, quay về products.js gốc */
ui.btnReset.addEventListener("click", function () {
    if (!isChanged()) return;
    if (!confirm("Bỏ toàn bộ thay đổi chưa xuất và quay về dữ liệu trong products.js?")) return;
    items = PRODUCTS.slice();
    renderAll();
});

/* ---------- 8. Khởi động ---------- */
fillToolbar();
fillFormSelects();
renderAll();