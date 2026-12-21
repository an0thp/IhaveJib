const diyCategories = window.JIB_DIY_CATEGORIES || [];
const diyProducts = Object.fromEntries(Object.entries(window.JIB_DIY_PRODUCTS || {}).map(([category, items]) => [
  category,
  items.map((item) => {
    const product = window.JIBCatalog.get(item.id);
    return { ...item, name: product.title, image: product.image, price: product.price, detailUrl: product.url };
  })
]));
const diySelected = {};
let diyActiveCategory = diyCategories[0]?.id || "cpu";

const diyElements = {
  categoryList: document.getElementById("diy-category-list"),
  productGrid: document.getElementById("diy-product-grid"),
  title: document.getElementById("builder-title"),
  selectedCount: document.getElementById("diy-selected-count"),
  total: document.getElementById("diy-total"),
  search: document.getElementById("diy-search"),
  sort: document.getElementById("diy-sort"),
  filterBrand: document.getElementById("diy-filter-brand"),
  filterSeries: document.getElementById("diy-filter-series"),
  filterModel: document.getElementById("diy-filter-model"),
  filterSocket: document.getElementById("diy-filter-socket"),
  empty: document.getElementById("diy-empty"),
  build: document.getElementById("diy-build-button"),
  reset: document.getElementById("diy-reset-button"),
  dialog: document.getElementById("diy-summary-dialog"),
  dialogList: document.getElementById("diy-dialog-list"),
  dialogTotal: document.getElementById("diy-dialog-total")
};

const diyEscape = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
})[character]);
const diyMoney = value => "฿" + Number(value || 0).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const diyCategory = id => diyCategories.find(category => category.id === id);
const diyFindProduct = (categoryId, productId) => (diyProducts[categoryId] || []).find(product => product.id === String(productId));
const diyKnownBrands = ["SILVERSTONE", "THERMALTAKE", "KINGSTON", "CORSAIR", "LOGITECH", "DEEPCOOL", "SEAGATE", "GIGABYTE", "SAMSUNG", "HIKSEMI", "MONTECH", "AEROCOOL", "SEGOTEP", "APACER", "NOCTUA", "NUBWO", "ASUS", "INTEL", "AMD", "G.SKILL", "WD", "ANTEC"];

function diyFacets(product) {
  const name = product.name.toUpperCase();
  const brand = diyKnownBrands.find(value => name.includes(value)) || name.split(/\s+/)[0];
  const series = name.match(/\b(RYZEN\s+[3579]|CORE\s+I[3579]|ROG\s+(?:STRIX|SWIFT|ASTRAL)?|TUF\s+GAMING|PRIME|PROART|TRIDENT\s+Z|FURY\s+BEAST|BARRACUDA|WD\s+(?:BLACK|BLUE))\b/)?.[1] || "";
  const model = name.match(/\b(?:I[3579]-\d{4,5}[A-Z]*|\d{4,5}X3D|\d{4,5}[GKF]?|RTX\s+\d{4}(?:\s+TI)?|RX\s+\d{4}\s*XT?)\b/)?.[0] || "";
  const socket = name.match(/\b(?:AM4|AM5|LGA\s*1700|LGA\s*1851|SOCKET\s*1700|SOCKET\s*1851)\b/)?.[0]?.replace("SOCKET ", "LGA ") || "";
  return { brand, series, model, socket };
}

function fillDiyFilter(select, label, values) {
  const previous = select.value;
  const unique = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "en"));
  select.innerHTML = `<option value="">${label}</option>${unique.map(value => `<option value="${diyEscape(value)}">${diyEscape(value)}</option>`).join("")}`;
  select.value = unique.includes(previous) ? previous : "";
  select.classList.toggle("has-value", Boolean(select.value));
}

function renderDiyFilters() {
  const facets = (diyProducts[diyActiveCategory] || []).map(diyFacets);
  fillDiyFilter(diyElements.filterBrand, "Brand", facets.map(item => item.brand));
  fillDiyFilter(diyElements.filterSeries, "Series", facets.map(item => item.series));
  fillDiyFilter(diyElements.filterModel, "Processor Number", facets.map(item => item.model));
  fillDiyFilter(diyElements.filterSocket, "Socket Type", facets.map(item => item.socket));
}

function loadDiySelection() {
  try {
    const stored = JSON.parse(localStorage.getItem("ihavejib-diy-selection") || "{}");
    Object.entries(stored).forEach(([categoryId, productId]) => {
      const product = diyFindProduct(categoryId, productId);
      if (product) diySelected[categoryId] = product;
    });
  } catch (_error) {
    localStorage.removeItem("ihavejib-diy-selection");
  }
}

function saveDiySelection() {
  const compact = Object.fromEntries(Object.entries(diySelected).map(([categoryId, product]) => [categoryId, product.id]));
  localStorage.setItem("ihavejib-diy-selection", JSON.stringify(compact));
}

function getDiySelection() {
  return diyCategories.map(category => ({ category, product: diySelected[category.id] })).filter(item => item.product);
}

function renderDiyCategories() {
  diyElements.categoryList.innerHTML = diyCategories.map(category => {
    const picked = diySelected[category.id];
    const isActive = category.id === diyActiveCategory;
    if (picked) {
      return `<div class="diy-picked-row${isActive ? " is-active" : ""}" data-category="${diyEscape(category.id)}" role="button" tabindex="0" aria-pressed="${isActive}" title="${diyEscape(picked.name)}">
        <div class="diy-picked-main">
          <span class="diy-picked-cat">${diyEscape(category.name)}</span>
          <span class="diy-picked-body">
            <img loading="lazy" src="${diyEscape(picked.image)}" alt="">
            <span class="diy-picked-info">
              <span class="diy-picked-name">${diyEscape(picked.name)}</span>
              <span class="diy-picked-meta">
                <a class="diy-picked-chip" href="${diyEscape(picked.detailUrl)}">ดูสเปคอุปกรณ์</a>
                <span class="diy-picked-qty">x 1</span>
              </span>
            </span>
          </span>
        </div>
        <div class="diy-picked-side">
          <span class="diy-picked-price">${diyMoney(picked.price)}</span>
          <button type="button" class="diy-picked-remove" data-remove="${diyEscape(category.id)}" aria-label="นำ ${diyEscape(category.name)} ออกจากชุดสเปค"><img src="assets/images/icons/trash.svg" alt=""></button>
        </div>
      </div>`;
    }
    return `<button type="button" class="diy-category-row${isActive ? " is-active" : ""}" data-category="${diyEscape(category.id)}" aria-pressed="${isActive}">
      <img loading="lazy" src="${diyEscape(category.uiIcon || category.icon)}" alt="" width="20" height="20">
      <span class="diy-category-name">${diyEscape(category.name)}</span>
    </button>`;
  }).join("");
}

function diyProductSpecs(product) {
  const name = product.name.toUpperCase();
  const first = (pattern, fallback = "-") => name.match(pattern)?.[1] || fallback;
  const capacity = first(/\b(\d+(?:\.\d+)?\s*(?:TB|GB))\b/);
  const frequency = first(/\b(\d+(?:\.\d+)?\s*GHZ)\b/);
  const model = first(/\b((?:RYZEN\s+[3579]\s+|CORE\s+I[3579]-?)?\d{4,5}[A-Z0-9]*|I[3579]-\d{4,5}[A-Z]*)\b/);
  const socket = first(/\b((?:SOCKET\s+)?(?:AM4|AM5|LGA\s*1700|LGA\s*1851))\b/);
  const interfaceName = first(/\b(PCIE\s*\d(?:X\d)?|NVME|SATA3|USB|WIRELESS)\b/);
  const color = first(/\b(BLACK|WHITE|BEIGE|RED)\b/);
  const formFactor = first(/\b(E-ATX|MICRO-ATX|MINI-ITX|ATX)\b/);
  const wattage = first(/\b(\d{3,4}W)\b/);
  const refreshRate = first(/\b(\d{2,3}HZ)\b/);

  if (diyActiveCategory === "cpu") return [["Processor", model], ["Base Frequency", frequency]];
  if (diyActiveCategory === "mainboard") return [["Socket", socket], ["Form Factor", formFactor]];
  if (diyActiveCategory === "vga") return [["Graphics", first(/\b((?:RTX|RX)\s+\d{4}(?:\s+TI|\s+XT)?)\b/)], ["Memory", first(/\b(\d+GB\s+GDDR\d)\b/)]];
  if (diyActiveCategory === "ram") return [["Capacity", capacity], ["Memory Speed", first(/\b(\d{4,5}MHZ)\b/)]];
  if (["harddisk", "ssd", "m2"].includes(diyActiveCategory)) return [["Capacity", capacity], ["Interface", interfaceName]];
  if (diyActiveCategory === "pccase") return [["Form Factor", formFactor], ["Color", color]];
  if (diyActiveCategory === "powersupply") return [["Power", wattage], ["Certification", first(/\b(80\s+PLUS(?:\s+GOLD)?)\b/)]];
  if (["cpucooler", "cpuliquid"].includes(diyActiveCategory)) return [["Cooling Type", diyActiveCategory === "cpuliquid" ? "Liquid Cooler" : "Air Cooler"], ["Radiator", first(/\b(\d{3}MM)\b/)]];
  if (diyActiveCategory === "monitor") return [["Screen Size", first(/\b(\d{2}(?:\.\d)?\s*(?:INCH|\"))\b/)], ["Refresh Rate", refreshRate]];
  if (diyActiveCategory === "keyboard") return [["Connection", interfaceName], ["Layout", first(/\b(EN\/TH|EN)\b/)]];
  if (diyActiveCategory === "mouse") return [["Connection", interfaceName], ["Color", color]];
  if (diyActiveCategory === "casefan") return [["Fan Size", first(/\b(\d{3}MM)\b/)], ["Lighting", /ARGB|RGB/.test(name) ? (name.includes("ARGB") ? "ARGB" : "RGB") : "-"]];
  if (diyActiveCategory === "accessory") return [["Capacity", first(/\b(\d{3,4}\s*VA)\b/)], ["Power", first(/\b(\d{3,4}\s*(?:W|WATT))\b/)]];
  if (diyActiveCategory === "gaminggear") return [["Size", first(/\b(\d{3}\s*x\s*\d{3}(?:\s*x\s*\d+)?)\b/i)], ["Color", color]];
  if (diyActiveCategory === "software") return [["Type", name.includes("OFFICE") ? "Office" : "Windows"], ["License", first(/\b(FPP|OEM|ESD)\b/)]];
  return [["Model", model], ["Details", capacity]];
}

function filteredDiyProducts() {
  const query = diyElements.search.value.trim().toLocaleUpperCase("th-TH");
  const selectedFilters = {
    brand: diyElements.filterBrand.value,
    series: diyElements.filterSeries.value,
    model: diyElements.filterModel.value,
    socket: diyElements.filterSocket.value
  };
  const products = [...(diyProducts[diyActiveCategory] || [])].filter(product => {
    const facets = diyFacets(product);
    return product.name.toLocaleUpperCase("th-TH").includes(query)
      && Object.entries(selectedFilters).every(([key, value]) => !value || facets[key] === value);
  });
  if (diyElements.sort.value === "price-asc") products.sort((a, b) => a.price - b.price);
  if (diyElements.sort.value === "price-desc") products.sort((a, b) => b.price - a.price);
  if (diyElements.sort.value === "name") products.sort((a, b) => a.name.localeCompare(b.name, "th"));
  return products;
}

function renderDiyProducts() {
  const category = diyCategory(diyActiveCategory);
  const products = filteredDiyProducts();
  const selectedId = diySelected[diyActiveCategory]?.id;
  diyElements.title.textContent = category?.name || "";
  diyElements.empty.hidden = products.length > 0;
  diyElements.productGrid.innerHTML = products.map(product => {
    const selected = product.id === selectedId;
    const specs = diyProductSpecs(product);
    const localProductUrl = product.detailUrl;
    return `<article class="diy-product-card${selected ? " is-selected" : ""}">
      <a class="diy-product-image" href="${localProductUrl}"><img loading="lazy" src="${diyEscape(product.image)}" alt="${diyEscape(product.name)}"></a>
      <a class="diy-product-name" href="${localProductUrl}"><h3 title="${diyEscape(product.name)}">${diyEscape(product.name)}</h3></a>
      <div class="diy-product-specs">${specs.map(([label, value]) => `<div><span>${diyEscape(label)}</span><strong>${diyEscape(value)}</strong></div>`).join("")}</div>
      <div class="diy-product-bottom"><strong class="diy-product-price">${diyMoney(product.price)}</strong><button type="button" data-select-product="${diyEscape(product.id)}" aria-label="${selected ? "นำสินค้าออกจากชุด" : "เพิ่มสินค้าเข้าชุด"}">${selected ? "−" : "+"}</button></div>
    </article>`;
  }).join("");
}

function renderDiySummary() {
  const selection = getDiySelection();
  const total = selection.reduce((sum, item) => sum + item.product.price, 0);
  diyElements.selectedCount.textContent = selection.length;
  diyElements.total.textContent = diyMoney(total);
  diyElements.build.disabled = selection.length === 0;
  diyElements.reset.disabled = selection.length === 0;
  renderDiyCategories();
}

function selectDiyCategory(categoryId) {
  if (!diyCategory(categoryId)) return;
  diyActiveCategory = categoryId;
  diyElements.search.value = "";
  diyElements.sort.value = "price-asc";
  renderDiyFilters();
  renderDiyCategories();
  renderDiyProducts();
  if (window.matchMedia("(max-width: 900px)").matches) {
    document.querySelector(".diy-products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function selectDiyProduct(productId) {
  const product = diyFindProduct(diyActiveCategory, productId);
  if (!product) return;
  if (diySelected[diyActiveCategory]?.id === product.id) delete diySelected[diyActiveCategory];
  else diySelected[diyActiveCategory] = product;
  saveDiySelection();
  renderDiySummary();
  renderDiyProducts();
}

function openDiySummary() {
  const selection = getDiySelection();
  const total = selection.reduce((sum, item) => sum + item.product.price, 0);
  diyElements.dialogList.innerHTML = selection.length ? selection.map(({ category, product }) => `<div class="diy-dialog-row">
    <img src="${diyEscape(product.image)}" alt="">
    <div><span>${diyEscape(category.name)}</span><strong>${diyEscape(product.name)}</strong></div>
    <b>${diyMoney(product.price)}</b>
  </div>`).join("") : "<p class=\"diy-empty\">ยังไม่มีรายการที่เลือก</p>";
  diyElements.dialogTotal.textContent = diyMoney(total);
  if (typeof diyElements.dialog.showModal === "function") diyElements.dialog.showModal();
  else diyElements.dialog.setAttribute("open", "");
}

function closeDiySummary() {
  if (typeof diyElements.dialog.close === "function") diyElements.dialog.close();
  else diyElements.dialog.removeAttribute("open");
}

function removeDiySelection(categoryId) {
  if (!diySelected[categoryId]) return;
  delete diySelected[categoryId];
  saveDiySelection();
  renderDiySummary();
  renderDiyProducts();
}

diyElements.categoryList.addEventListener("click", event => {
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    event.preventDefault();
    removeDiySelection(remove.dataset.remove);
    return;
  }
  if (event.target.closest(".diy-picked-chip")) return;
  const row = event.target.closest("[data-category]");
  if (row) selectDiyCategory(row.dataset.category);
});
diyElements.categoryList.addEventListener("keydown", event => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest(".diy-picked-row");
  if (!row) return;
  event.preventDefault();
  selectDiyCategory(row.dataset.category);
});
diyElements.productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-select-product]");
  if (button) selectDiyProduct(button.dataset.selectProduct);
});
diyElements.search.addEventListener("input", renderDiyProducts);
diyElements.sort.addEventListener("change", renderDiyProducts);
[diyElements.filterBrand, diyElements.filterSeries, diyElements.filterModel, diyElements.filterSocket].forEach(select => {
  select.addEventListener("change", () => {
    select.classList.toggle("has-value", Boolean(select.value));
    renderDiyProducts();
  });
});
diyElements.build.addEventListener("click", openDiySummary);

const diyMode3d = document.getElementById("diy-mode-3d");
const diyModeNote = document.getElementById("diy-mode-note");
diyMode3d?.addEventListener("click", () => { if (diyModeNote) diyModeNote.hidden = !diyModeNote.hidden; });
document.getElementById("diy-dialog-close").addEventListener("click", closeDiySummary);
document.getElementById("diy-dialog-edit").addEventListener("click", closeDiySummary);
diyElements.dialog.addEventListener("click", event => { if (event.target === diyElements.dialog) closeDiySummary(); });
diyElements.reset.addEventListener("click", () => {
  Object.keys(diySelected).forEach(categoryId => delete diySelected[categoryId]);
  saveDiySelection();
  renderDiySummary();
  renderDiyProducts();
});

const categoryToggle = document.getElementById("sets-category-toggle");
const categoryMenu = document.getElementById("sets-category-menu");
categoryToggle.addEventListener("click", event => {
  event.stopPropagation();
  const willOpen = categoryMenu.hidden;
  categoryMenu.hidden = !willOpen;
  categoryToggle.setAttribute("aria-expanded", String(willOpen));
});
document.addEventListener("click", event => {
  if (categoryMenu.hidden || event.target.closest(".sets-category-holder")) return;
  categoryMenu.hidden = true;
  categoryToggle.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (diyElements.dialog.open) closeDiySummary();
  if (!categoryMenu.hidden) {
    categoryMenu.hidden = true;
    categoryToggle.setAttribute("aria-expanded", "false");
    categoryToggle.focus();
  }
});

loadDiySelection();
renderDiyFilters();
renderDiySummary();
renderDiyProducts();
