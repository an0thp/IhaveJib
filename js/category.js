(() => {
  const bundle = window.IHAVECPU_BUNDLE || {};
  const params = new URLSearchParams(location.search);
  const categoryKey = params.get("category") || "notebook";
  const subcategory = params.get("sub") || "ดูทั้งหมด";

  const categoryMeta = {
    "computer-set": { title: "คอมพิวเตอร์เซต", description: "คอมพิวเตอร์ประกอบพร้อมใช้งานจากข้อมูลสินค้าของเรา", icon: "pc-display.svg" },
    notebook: { title: "โน้ตบุ๊ก", description: "Notebook Gaming รุ่นน่าใช้ เล่นลื่น ภาพสวย ราคาโดนใจ", icon: "laptop2.svg" },
    desktop: { title: "คอมพิวเตอร์ตั้งโต๊ะ", description: "คอมพิวเตอร์สำหรับทำงาน เรียน และเล่นเกม", icon: "display.svg" },
    diy: { title: "จัดสเปกคอม", description: "เลือกชิ้นส่วนคอมพิวเตอร์ให้ตรงกับการใช้งานของคุณ", icon: "tools.svg" },
    tablet: { title: "แท็บเล็ต", description: "อุปกรณ์พกพาและอุปกรณ์เสริมที่คัดเลือกไว้", icon: "phone.svg" },
    cpu: { title: "ซีพียู", description: "CPU จาก Intel และ AMD สำหรับทุกระดับการใช้งาน", icon: "cpu.svg" },
    gpu: { title: "การ์ดจอ", description: "กราฟิกการ์ดสำหรับเล่นเกม ทำงาน และสร้างคอนเทนต์", icon: "gpu-card.svg" },
    mainboard: { title: "เมนบอร์ด", description: "เมนบอร์ดสำหรับแพลตฟอร์ม Intel และ AMD", icon: "motherboard.svg" },
    ram: { title: "แรม", description: "หน่วยความจำสำหรับคอมพิวเตอร์และโน้ตบุ๊ก", icon: "memory.svg" },
    storage: { title: "ฮาร์ดดิสก์ และ เอสเอสดี", description: "อุปกรณ์จัดเก็บข้อมูลและอุปกรณ์เชื่อมต่อ", icon: "safe2.svg" },
    psu: { title: "พาวเวอร์ซัพพลาย", description: "แหล่งจ่ายไฟสำหรับคอมพิวเตอร์ตั้งโต๊ะ", icon: "plugin.svg" },
    case: { title: "เคส", description: "เคสคอมพิวเตอร์สำหรับการจัดสเปกในสไตล์คุณ", icon: "case.svg" },
    cooling: { title: "ชุดระบายความร้อน", description: "ชุดน้ำ ซิงค์ลม และพัดลมระบายความร้อน", icon: "fan.svg" },
    gaming: { title: "เกมมิ่งเกียร์", description: "อุปกรณ์สำหรับเกมเมอร์จากข้อมูลสินค้าของเรา", icon: "controller.svg" },
    monitor: { title: "จอมอนิเตอร์", description: "จอภาพสำหรับทำงานและเล่นเกม", icon: "display.svg" },
    keyboard: { title: "คีย์บอร์ด", description: "คีย์บอร์ดสำหรับทำงานและเล่นเกม", icon: "keyboard.svg" },
    mouse: { title: "เมาส์", description: "เมาส์แบบมีสายและไร้สายสำหรับทุกการใช้งาน", icon: "mouse2.svg" },
    speaker: { title: "ลำโพงและเสียง", description: "อุปกรณ์เสียงสำหรับคอมพิวเตอร์และความบันเทิง", icon: "youtubecolor.svg" },
    chair: { title: "เก้าอี้เกมมิ่ง", description: "อุปกรณ์เกมมิ่งและอุปกรณ์เสริมเพื่อการใช้งานที่สบายขึ้น", icon: "controller.svg" },
    desk: { title: "โต๊ะเกมมิ่ง", description: "อุปกรณ์เสริมสำหรับจัดโต๊ะคอมพิวเตอร์", icon: "display.svg" },
    streaming: { title: "อุปกรณ์สตรีมมิ่ง", description: "อุปกรณ์สำหรับไลฟ์ สตรีม และประชุมออนไลน์", icon: "youtube.svg" },
    accessory: { title: "อุปกรณ์เสริม", description: "อุปกรณ์ไอทีเสริมสำหรับทุกการใช้งาน", icon: "plugin.svg" },
    software: { title: "ซอฟต์แวร์", description: "ซอฟต์แวร์และอุปกรณ์ที่เกี่ยวข้องกับคอมพิวเตอร์", icon: "_grid-fill.svg" },
    smartwatch: { title: "สมาร์ทวอทช์", description: "อุปกรณ์พกพาและอุปกรณ์เสริมจากข้อมูลสินค้าของเรา", icon: "alarm-clock.svg" }
  };

  const meta = categoryMeta[categoryKey] || categoryMeta.notebook;
  const flatten = (object = {}) => Object.values(object).flatMap((items) => Array.isArray(items) ? items : []);
  const unique = (items) => [...new Map(items.filter(Boolean).map((item) => [item.product_id || item.sku || item.name_th, item])).values()];
  const pcSets = flatten(bundle.pcSetsByCategoryId);
  const diyProducts = flatten(bundle.diyByCategoryId);
  const accessories = flatten(bundle.accessoriesByAddition);
  const notebooks = unique([...(bundle.notebooksDefault || []), ...flatten(bundle.notebooksByBrandId)]);
  const allProducts = unique([...notebooks, ...pcSets, ...diyProducts, ...accessories]);

  const sourceMap = {
    "computer-set": pcSets,
    desktop: pcSets,
    notebook: notebooks,
    diy: diyProducts,
    cpu: bundle.diyByCategoryId?.[9] || [],
    mainboard: bundle.diyByCategoryId?.[28] || [],
    ram: bundle.diyByCategoryId?.[29] || [],
    gpu: bundle.diyByCategoryId?.[30] || [],
    keyboard: bundle.diyByCategoryId?.[34] || [],
    psu: bundle.diyByCategoryId?.[45] || [],
    cooling: unique([...(bundle.diyByCategoryId?.[47] || []), ...(bundle.diyByCategoryId?.["47_97"] || []), ...(bundle.diyByCategoryId?.["47_98"] || [])]),
    mouse: bundle.diyByCategoryId?.[48] || [],
    monitor: bundle.diyByCategoryId?.[49] || [],
    accessory: bundle.accessoriesByAddition?.all || accessories,
    storage: accessories,
    gaming: unique([...(bundle.diyByCategoryId?.[34] || []), ...(bundle.diyByCategoryId?.[48] || []), ...accessories]),
    streaming: accessories,
    speaker: accessories,
    case: diyProducts.filter((item) => /CASE|เคส/i.test(item.name_th || "")),
    tablet: accessories,
    chair: accessories,
    desk: accessories,
    software: accessories,
    smartwatch: accessories
  };

  const stripHtml = (value = "") => {
    const box = document.createElement("div");
    box.innerHTML = value;
    return box.textContent.replace(/\s+/g, " ").trim();
  };
  const money = (value) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(Number(value || 0));
  const escapeHtml = (value = "") => value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

  let products = unique(sourceMap[categoryKey]?.length ? sourceMap[categoryKey] : allProducts);
  const subWords = subcategory.toLowerCase().split(/[\s/]+/).filter((word) => word.length > 2 && !/ทั้งหมด|สำหรับ|อุปกรณ์/.test(word));
  const narrowed = products.filter((item) => subWords.some((word) => `${item.name_th || ""} ${item.brand || ""}`.toLowerCase().includes(word)));
  if (narrowed.length >= 2) products = narrowed;

  const title = document.getElementById("category-title");
  const description = document.getElementById("category-description");
  const listTitle = document.getElementById("category-list-title");
  const count = document.getElementById("category-count");
  const grid = document.getElementById("category-products");
  const empty = document.getElementById("category-empty");
  const sort = document.getElementById("category-sort");
  const search = document.getElementById("category-search");

  title.textContent = `${meta.title} ${subcategory !== "ดูทั้งหมด" ? subcategory : ""}`.trim();
  description.textContent = meta.description;
  listTitle.textContent = `${meta.title}${subcategory !== "ดูทั้งหมด" ? ` (${subcategory})` : ""}`;
  document.title = `${title.textContent} | JIB`;

  const cardMarkup = (item) => {
    const name = escapeHtml(item.name_th || "สินค้า JIB");
    const image = item.image800 || item.image || "assets/images/logo_c.png";
    const details = escapeHtml(stripHtml(item.size_guide_th) || [item.brand, item.sku].filter(Boolean).join(" • "));
    const sale = Number(item.price_sale || item.price_before || 0);
    const before = Number(item.price_before || 0);
    const id = encodeURIComponent(item.product_id || item.sku || "");
    return `<article class="category-product-card">
      <a class="category-product-image" href="product.html?id=${id}"><img src="${image}" alt="${name}" loading="lazy">${item.discount ? `<span>${escapeHtml(item.discount)}</span>` : ""}</a>
      <div class="category-product-copy">
        <a class="category-product-name" href="product.html?id=${id}">${name}</a>
        <p>${details}</p>
        <div class="category-product-price"><strong>${money(sale)}</strong>${before > sale ? `<del>${money(before)}</del>` : ""}</div>
      </div>
    </article>`;
  };

  const render = () => {
    const query = search.value.trim().toLowerCase();
    let list = products.filter((item) => !query || `${item.name_th || ""} ${item.brand || ""} ${stripHtml(item.size_guide_th)}`.toLowerCase().includes(query));
    list = [...list].sort((a, b) => {
      if (sort.value === "price-asc") return Number(a.price_sale || 0) - Number(b.price_sale || 0);
      if (sort.value === "name") return (a.name_th || "").localeCompare(b.name_th || "", "th");
      return Number(b.price_sale || 0) - Number(a.price_sale || 0);
    });
    count.textContent = `จำนวน ${list.length} รายการ`;
    grid.innerHTML = list.map(cardMarkup).join("");
    empty.hidden = list.length > 0;
  };

  document.getElementById("category-search-form")?.addEventListener("submit", (event) => { event.preventDefault(); render(); });
  search?.addEventListener("input", render);
  sort?.addEventListener("change", render);
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach((item) => item.classList.toggle("is-active", item === button));
    grid.classList.toggle("is-list", button.dataset.view === "list");
  }));

  render();
})();
