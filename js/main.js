/* ==========================================================
   main.js - Logic trang chính
   Đọc PRODUCTS, vẽ thẻ sản phẩm, xử lý lọc và tìm kiếm.
   Cần nạp sau config.js, utils.js, products.js
   ========================================================== */

/* ---------- 1. Trạng thái bộ lọc hiện tại ---------- */
const state = {
    platform: "all",      // "all" hoặc id nền tảng
    category: "all",      // "all" hoặc id danh mục cha
    subcategory: "all",   // "all" hoặc id danh mục con
    keyword: ""           // từ khóa đã chuẩn hóa (bỏ dấu, chữ thường)
};

/* Số món nổi bật tối đa */
const MAX_FEATURED = 6;

/* ---------- 2. Lấy các phần tử HTML cần dùng ---------- */
const el = {
    avatar: document.getElementById("header-avatar"),
    profileTags: document.getElementById("profile-tags"),
    title: document.getElementById("site-title"),
    tagline: document.getElementById("site-tagline"),
    footerName: document.getElementById("footer-name"),
    year: document.getElementById("current-year"),
    search: document.getElementById("search-input"),
    platformFilters: document.getElementById("platform-filters"),
    categoryFilters: document.getElementById("category-filters"),
    subcategoryGroup: document.getElementById("subcategory-group"),
    subcategoryFilters: document.getElementById("subcategory-filters"),
    resultCount: document.getElementById("result-count"),
    productList: document.getElementById("product-list"),
    emptyMessage: document.getElementById("empty-message"),
    featuredSection: document.getElementById("featured-section"),
    featuredList: document.getElementById("featured-list")
};

/* ---------- 3. Thông tin site ---------- */
function renderSiteInfo() {
    el.title.textContent = SITE_CONFIG.name;
    el.tagline.textContent = SITE_CONFIG.tagline;
    el.footerName.textContent = SITE_CONFIG.name;
    el.year.textContent = new Date().getFullYear();
    document.title = SITE_CONFIG.name + " - " + SITE_CONFIG.tagline;

    // Ảnh đại diện: có ảnh thì hiện ảnh, không thì hiện chữ cái đầu của tên site
    if (SITE_CONFIG.avatar) {
        el.avatar.innerHTML = '<img src="' + escapeHTML(SITE_CONFIG.avatar) +
            '" alt="' + escapeHTML(SITE_CONFIG.name) + '">';
    } else {
        el.avatar.textContent = SITE_CONFIG.name.charAt(0).toUpperCase();
    }

    // Nhãn số đo
    el.profileTags.innerHTML = SITE_CONFIG.profile.map(function (item) {
        return '<span class="profile-tag">' + escapeHTML(item.icon) + " " +
               escapeHTML(item.text) + "</span>";
    }).join("");
}

/* ---------- 4. Vẽ thẻ sản phẩm ---------- */
function createProductCard(product, showFeaturedBadge) {
    const platform = getPlatformById(product.platform);
    const category = getCategoryById(product.category);
    const sub = getSubcategoryById(product.category, product.subcategory);

    const platformId = platform ? platform.id : "";
    const platformName = platform ? platform.name : "";
    const buttonText = platform ? platform.buttonText : "Xem sản phẩm";

    let categoryText = category ? category.name : "";
    if (sub) categoryText += " › " + sub.name;

    const featuredBadge = (showFeaturedBadge && product.featured)
        ? '<span class="badge-featured">Nổi bật</span>' : "";

    const platformBadge = platform
        ? '<span class="badge-platform badge-' + platformId + '">' + escapeHTML(platformName) + "</span>" : "";

    return '' +
        '<article class="product-item">' +
          '<div class="product-card">' +
            '<div class="product-image-wrap">' +
              '<img class="product-image" loading="lazy" src="' + escapeHTML(product.image) + '" alt="' + escapeHTML(product.name) + '">' +
              featuredBadge + platformBadge +
            '</div>' +
            '<div class="product-body">' +
              '<p class="product-code">Mã: ' + escapeHTML(product.code) + '</p>' +
              '<p class="product-category">' + escapeHTML(categoryText) + '</p>' +
              '<h3 class="product-name">' + escapeHTML(product.name) + '</h3>' +
              '<p class="product-price">' + formatPrice(product.price) + '</p>' +
              '<p class="product-size">' + (product.size ? '👕 ' + escapeHTML(product.size) : '') + '</p>' +
              '<p class="product-review">' + escapeHTML(product.review) + '</p>' +
              '<a class="btn-buy btn-' + platformId + '" href="' + escapeHTML(product.link) + '" target="_blank" rel="noopener noreferrer sponsored">' +
                escapeHTML(buttonText) +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>';
}

/* ---------- 5. Lọc sản phẩm theo trạng thái ---------- */
function getFilteredProducts() {
    return PRODUCTS.filter(function (p) {
        if (state.platform !== "all" && p.platform !== state.platform) return false;
        if (state.category !== "all" && p.category !== state.category) return false;
        if (state.subcategory !== "all" && p.subcategory !== state.subcategory) return false;

        if (state.keyword) {
            // Tìm trong tên và mã (đã bỏ dấu, chữ thường)
            const haystack = normalizeText(p.name + " " + p.code);
            if (haystack.indexOf(state.keyword) === -1) return false;
        }
        return true;
    });
}

/* ---------- 6. Vẽ danh sách chính ---------- */
function renderProducts() {
    const list = getFilteredProducts();

    el.productList.innerHTML = list.map(function (p) {
        return createProductCard(p, true);
    }).join("");

    el.emptyMessage.hidden = list.length > 0;
    el.resultCount.textContent = list.length > 0 ? "Tìm thấy " + list.length + " sản phẩm" : "";

    renderFeatured();
}

/* ---------- 7. Khu Nổi bật ----------
   Chỉ hiện khi KHÔNG lọc/tìm kiếm gì, và có ít nhất 1 món nổi bật. */
function isFiltering() {
    return state.platform !== "all" || state.category !== "all" ||
           state.subcategory !== "all" || state.keyword !== "";
}

function renderFeatured() {
    const featured = PRODUCTS.filter(function (p) { return p.featured === true; })
                             .slice(0, MAX_FEATURED);

    if (isFiltering() || featured.length === 0) {
        el.featuredSection.hidden = true;
        return;
    }

    el.featuredList.innerHTML = featured.map(function (p) {
        return createProductCard(p, true);
    }).join("");
    el.featuredSection.hidden = false;
}

/* ---------- 8. Nút lọc ---------- */
function createFilterButton(label, value, isActive, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn" + (isActive ? " active" : "");
    btn.textContent = label;
    btn.addEventListener("click", function () { onClick(value); });
    return btn;
}

function renderPlatformFilters() {
    el.platformFilters.innerHTML = "";
    el.platformFilters.appendChild(
        createFilterButton("Tất cả", "all", state.platform === "all", setPlatform)
    );
    PLATFORMS.forEach(function (p) {
        el.platformFilters.appendChild(
            createFilterButton(p.name, p.id, state.platform === p.id, setPlatform)
        );
    });
}

function renderCategoryFilters() {
    el.categoryFilters.innerHTML = "";
    el.categoryFilters.appendChild(
        createFilterButton("Tất cả", "all", state.category === "all", setCategory)
    );
    CATEGORIES.forEach(function (c) {
        el.categoryFilters.appendChild(
            createFilterButton(c.name, c.id, state.category === c.id, setCategory)
        );
    });
}

function renderSubcategoryFilters() {
    const category = getCategoryById(state.category);

    // Không chọn danh mục, hoặc danh mục không có con -> ẩn hàng nút nhỏ
    if (!category || category.children.length === 0) {
        el.subcategoryGroup.hidden = true;
        el.subcategoryFilters.innerHTML = "";
        return;
    }

    el.subcategoryFilters.innerHTML = "";
    el.subcategoryFilters.appendChild(
        createFilterButton("Tất cả " + category.name.toLowerCase(), "all",
                           state.subcategory === "all", setSubcategory)
    );
    category.children.forEach(function (s) {
        el.subcategoryFilters.appendChild(
            createFilterButton(s.name, s.id, state.subcategory === s.id, setSubcategory)
        );
    });
    el.subcategoryGroup.hidden = false;
}

/* ---------- 9. Xử lý khi người dùng bấm / gõ ---------- */
function setPlatform(id) {
    state.platform = id;
    renderPlatformFilters();
    renderProducts();
}

function setCategory(id) {
    state.category = id;
    state.subcategory = "all";   // đổi danh mục cha thì reset danh mục con
    renderCategoryFilters();
    renderSubcategoryFilters();
    renderProducts();
}

function setSubcategory(id) {
    state.subcategory = id;
    renderSubcategoryFilters();
    renderProducts();
}

el.search.addEventListener("input", function () {
    state.keyword = normalizeText(el.search.value);
    renderProducts();
});

/* ---------- 10. Khởi động ---------- */
function init() {
    renderSiteInfo();
    renderPlatformFilters();
    renderCategoryFilters();
    renderSubcategoryFilters();
    renderProducts();
}

init();