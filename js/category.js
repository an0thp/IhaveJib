(() => {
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

  const discovery = window.JIBProductDiscovery;
  const isSearch = params.has("q");
  const isNewArrivals = params.get("collection") === "new" && !isSearch;
  const newArrivalIds = new Set(["88495", "bundle-51470", "bundle-51464", "bundle-51463", "87781"]);
  const hasCategory = (!isSearch && !isNewArrivals) || params.has("category");
  const initialQuery = params.get("q")?.trim() || "";
  const meta = hasCategory && Object.hasOwn(categoryMeta, categoryKey) ? categoryMeta[categoryKey] : null;
  const title = document.getElementById("category-title");
  const description = document.getElementById("category-description");
  const listTitle = document.getElementById("category-list-title");
  const count = document.getElementById("category-count");
  const grid = document.getElementById("category-products");
  const empty = document.getElementById("category-empty");
  const sort = document.getElementById("category-sort");
  const search = document.getElementById("category-search");

  const money = new Intl.NumberFormat("th-TH", {
    style: "currency", currency: "THB", minimumFractionDigits: 0, maximumFractionDigits: 2
  });
  const escapeHtml = (value = "") => String(value).replace(/[&<>"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
  })[char]);
  const guide = document.createElement("template");
  const textOf = (html = "") => {
    guide.innerHTML = html;
    return guide.content.textContent.replace(/\s+/g, " ").trim();
  };

  if (isSearch) {
    title.textContent = "ผลการค้นหาสินค้า";
    description.textContent = initialQuery ? `คำค้น “${initialQuery}”` : "ค้นหาด้วยชื่อสินค้า แบรนด์ รุ่น หรือรหัสสินค้า";
    listTitle.textContent = meta ? `ผลการค้นหาในหมวด${meta.title}` : "รายการสินค้า";
    search.value = initialQuery;
    sort.add(new Option("ความเกี่ยวข้อง", "relevance"), 0);
    sort.value = "relevance";
    // The mobile search is injected by the shared header script after this page script.
    document.addEventListener("DOMContentLoaded", () => {
      const mobileInput = document.getElementById("site-mobile-search-input");
      if (mobileInput) mobileInput.value = initialQuery;
    });
  } else if (isNewArrivals) {
    title.textContent = listTitle.textContent = "สินค้ามาใหม่";
    description.textContent = "รุ่นจากส่วนสินค้ามาใหม่ที่มีรายละเอียดในแค็ตตาล็อกนี้";
  } else {
    const name = meta?.title || "ไม่พบหมวดหมู่สินค้า";
    title.textContent = subcategory === "ดูทั้งหมด" ? name : `${name} · ${subcategory}`;
    description.textContent = meta?.description || "เลือกหมวดหมู่สินค้าเพื่อดูรายการ";
    listTitle.textContent = title.textContent;
  }
  document.title = `${title.textContent} | JIB`;

  const cardMarkup = ({ title, image, guide, brand, code, price, original, url }) => {
    const name = escapeHtml(title);
    const details = escapeHtml(textOf(guide) || [brand, code].filter(Boolean).join(" • "));
    const discount = price > 0 && original > price ? Math.round((1 - price / original) * 100) : 0;
    return `<article class="category-product-card">
      <a class="category-product-image" href="${url}"><img src="${escapeHtml(image || "assets/images/logo_c.png")}" alt="${name}" loading="lazy">${discount ? `<span>-${discount}%</span>` : ""}</a>
      <div class="category-product-copy">
        <a class="category-product-name" href="${url}">${name}</a>
        <p>${details}</p>
        <div class="category-product-price"><strong>${price ? money.format(price) : "สอบถามราคา"}</strong>${discount ? `<del>${money.format(original)}</del>` : ""}</div>
      </div>
    </article>`;
  };

  const render = () => {
    const query = isSearch ? initialQuery : search.value.trim();
    let list = isSearch && !discovery.normalize(query) ? [] : discovery.find({
      query, category: hasCategory ? categoryKey : undefined, subcategory: hasCategory ? subcategory : undefined
    });
    if (isNewArrivals) list = list.filter((product) => newArrivalIds.has(product.id));
    if (sort.value === "name") list.sort((a, b) => a.title.localeCompare(b.title, "th"));
    if (sort.value === "price-asc" || sort.value === "price-desc") {
      const direction = sort.value === "price-asc" ? 1 : -1;
      list.sort((a, b) => Number(!a.price) - Number(!b.price) || direction * (a.price - b.price));
    }
    count.textContent = `จำนวน ${list.length} รายการ`;
    grid.innerHTML = list.map(cardMarkup).join("");
    empty.textContent = isSearch
      ? (query ? `ไม่พบสินค้าสำหรับ “${query}”` : "กรุณากรอกคำค้นหาสินค้า")
      : "ไม่พบสินค้าในหมวดหมู่นี้";
    empty.hidden = list.length > 0;
  };

  // The header submits a global search. Typing on a category page still previews results in that category.
  if (!isSearch) search.addEventListener("input", render);
  sort.addEventListener("change", render);
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach((item) => item.classList.toggle("is-active", item === button));
    grid.classList.toggle("is-list", button.dataset.view === "list");
  }));

  render();
})();
