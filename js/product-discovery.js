(() => {
  const catalog = window.JIBCatalog;
  const bundle = window.IHAVECPU_BUNDLE;
  const knownTypes = new Map();
  const diyTypes = {
    cpu: "cpu", mainboard: "mainboard", vga: "gpu", ram: "ram", harddisk: "storage",
    ssd: "storage", m2: "storage", pccase: "case", powersupply: "psu", cpucooler: "cooling",
    cpuliquid: "cooling", monitor: "monitor", keyboard: "keyboard", mouse: "mouse"
  };
  for (const [key, items] of Object.entries(window.JIB_DIY_PRODUCTS)) {
    for (const item of items) knownTypes.set(catalog.get(item.id).id, diyTypes[key]);
  }
  const bundleTypes = {
    9: "cpu", 28: "mainboard", 29: "ram", 30: "gpu", 34: "keyboard", 45: "psu", 47: "cooling",
    "47_97": "cooling", "47_98": "cooling", "47_99": "cooling", 48: "mouse", 49: "monitor", 50: "accessory"
  };
  const recordType = (items, type) => {
    for (const item of items) {
      const product = catalog.fromBundle(item);
      if (product) knownTypes.set(product.id, type);
    }
  };
  for (const [key, items] of Object.entries(bundle.diyByCategoryId)) recordType(items, bundleTypes[key]);
  recordType(Object.values(bundle.pcSetsByCategoryId).flat(), "computer-set");
  recordType([...bundle.notebooksDefault, ...Object.values(bundle.notebooksByBrandId).flat()], "notebook");

  // Snapshot titles start with a product type. Match that prefix before looking at its specifications.
  const titleTypes = [
    ["computer-set", /^(?:computer set|คอมพิวเตอร์เซ[ต็ท])/i],
    ["desktop", /^(?:desktop|all[ -]in[ -]one|mini pc|ออลอินวัน)\b/i],
    ["notebook", /^(?:notebook|laptop)\b|^โน้ตบุ[๊๊ก]/i],
    ["tablet", /^(?:tablet|(?:apple\s+)?ipad|samsung galaxy tab|lenovo tab|xiaomi pad|แท็บเล็ต)(?!\s+(?:case|cover|screen protector))/i],
    ["smartwatch", /^(?:smart\s*watch|fitness tracker|apple watch|samsung galaxy watch|garmin watch|สมาร์ทวอทช์)/i],
    ["software", /^(?:software|microsoft (?:windows|office|365)|antivirus|ซอฟต์แวร์)/i],
    ["cooling", /^(?:cpu (?:air |liquid )?cooler|case fan|fan\b|air cooler|liquid cooler|thermal paste|ชุดน้ำ|ซิงค์ลม)/i],
    ["cpu", /^cpu(?:\s*\(|\s+(?:amd|intel)\b|$)|^ซีพียู/i],
    ["gpu", /^(?:vga|graphics card|video card)\s*(?:\(|amd\b|nvidia\b|geforce\b|radeon\b)|^การ์ดจอ/i],
    ["mainboard", /^(?:mainboard|mainbaord|motherboard)\b|^เมนบอร์ด/i],
    ["ram", /^(?:ram|memory module)\b|^\d+\s*gb\b[^()]*?(?:\([^)]*\)[^()]*)?\b(?:ram|ddr[345])\b/i],
    ["storage", /^(?:hdd|hard\s*disk|ssd|nas)\b|^\d+(?:\.\d+)?\s*(?:gb|tb)\b.*\b(?:hdd|ssd|sata[23]?|nvme|hard drive)\b/i],
    ["psu", /^(?:psu|power supply)\b/i],
    ["case", /^(?:pc case|case)(?!\s+fan)\s*(?:\(|$)|^เคสคอม/i],
    ["monitor", /^(?:(?:portable )?monitor|display)(?!\s+(?:arm|mount|cable))\b|^จอมอนิเตอร์/i],
    ["keyboard", /^(?:(?:mechanical |wireless |gaming )?keyboard|keypad)(?!\s+(?:switch|keycap))\b|^คีย์บอร์ด/i],
    ["mouse", /^(?:(?:wired |wireless |gaming )?mouse)(?!\s+(?:pad|bungee))\b|^เมาส์(?!แพด)/i],
    ["speaker", /^(?:(?:bluetooth |computer )?speaker|soundbar|(?:gaming )?headset|headphones|earphones)\b|^ลำโพง|^หูฟัง/i],
    ["chair", /^(?:gaming chair|ergonomic chair|office chair|เก้าอี้เกมมิ่ง)/i],
    ["desk", /^(?:gaming desk|standing desk|โต๊ะเกมมิ่ง|โต๊ะปรับระดับ)/i],
    ["streaming", /^(?:webcam|capture card|(?:usb |gaming )?microphone|เว็บแคม|ไมโครโฟน)\b/i],
    ["accessory", /^(?:ups|(?:lan |utp |sleeved |sleeved cale|fiber patch |patch |riser |extender riser |pcie riser |pci-e extended |pci-e extender )?cable|usb hub|mouse pad|monitor arm|vga holder|angle adapter|sound card|cooling pad|fan controller|modular connector|fiber patch cord|patch cord|ugreen vga male)\b/i],
    ["gaming", /^(?:gaming controller|gamepad|joystick|พวงมาลัยเกม)/i]
  ];
  const aliases = [
    [/อินเทล/g, "intel"], [/เอเอ็มดี/g, "amd"], [/เอซุส|เอซัส/g, "asus"], [/เรเซอร์/g, "razer"],
    [/โน[้๊]ตบุ[๊้]?[กค]/g, "notebook"], [/แท็บเล็ต/g, "tablet"],
    [/ซีพียู/g, "cpu"], [/การ์ด(?:แสดงผล|จอ)/g, "vga"], [/เมนบอร์ด/g, "mainboard"],
    [/จอมอนิเตอร์/g, "monitor"], [/คีย์บอร์ด/g, "keyboard"], [/เมาส์/g, "mouse"],
    [/เอสเอสดี/g, "ssd"], [/ฮาร์ดดิสก์/g, "hdd"]
  ];
  const normalize = (text) => {
    let value = String(text ?? "").normalize("NFKC").toLowerCase();
    for (const [pattern, replacement] of aliases) value = value.replace(pattern, ` ${replacement} `);
    return value.replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, "$1$2 ")
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  };
  const rows = catalog.products.map((product) => {
    const title = product.title.replace(/^\[(?:BY|PRE) ORDER\]\s*/i, "");
    const type = knownTypes.get(product.id) || titleTypes.find(([, pattern]) => pattern.test(title))?.[0];
    const text = normalize(`${product.title} ${product.brand || ""} ${product.code} ${product.id}`);
    return { product, title, type, text, words: new Set(text.split(" ")) };
  });
  const components = new Set(["cpu", "gpu", "mainboard", "ram", "storage", "psu", "case", "cooling"]);
  const gear = new Set(["keyboard", "mouse", "speaker", "chair", "desk"]);
  const matchesCategory = (row, key) => row.type === key
    || (key === "desktop" && row.type === "computer-set")
    || (key === "diy" && components.has(row.type))
    || (key === "gaming" && gear.has(row.type) && /\bgaming\b|เกมมิ่ง|\brazer\b/i.test(row.title));

  const subcategoryRules = {
    "ซีพียู Intel": /^cpu\s*(?:\([^)]*\)\s*)?intel\b/i,
    "ซีพียู AMD": /^cpu\s*(?:\([^)]*\)\s*)?amd\b/i,
    "Socket AM4 / AM5": /\bam[45]\b/i,
    "NVIDIA GeForce": /\b(?:nvidia|geforce)\b/i,
    "AMD Radeon": /\bradeon\b/i,
    "การ์ดจอสำหรับทำงาน": /\b(?:quadro|rtx\s*a\d|radeon pro|workstation)\b/i,
    "เมนบอร์ด Intel": /\b(?:intel|lga\s*(?:1[1278]00|1851)|b(?:460|560|660|760|860)|h(?:410|470|510|570|610|670|710|770|810)|z(?:390|490|590|690|790|890))\b/i,
    "เมนบอร์ด AMD": /\b(?:amd|am[45]|a(?:320|520|620)|b(?:350|450|550|650e?|840|850)|x(?:370|470|570|670e?|870e?))\b/i,
    "ATX / Micro ATX": /\b(?:micro[- ]?atx|m[- ]atx|atx)\b/i,
    "แรมโน้ตบุ๊ก": /\b(?:so[- ]?dimm|notebook|laptop)\b/i,
    "SSD M.2": /\b(?:m[. ]?2|nvme)\b/i,
    "SSD SATA": /^(?=.*\bssd\b)(?=.*\bsata[23]?\b)(?!.*\bnvme\b)/i,
    Harddisk: /\b(?:hdd|hard\s*disk|hard drive)\b/i,
    "80 Plus Bronze": /\bbronze\b/i,
    "80 Plus Gold": /\bgold\b/i,
    Modular: /(?<!non[- ])\bmodular\b/i,
    "ATX Case": /(?<![-a-z])atx\b/i,
    "Micro ATX Case": /\b(?:micro[- ]?atx|m[- ]atx|matx)\b/i,
    "Mini ITX Case": /\b(?:mini[- ]?itx|mitx)\b/i,
    "ชุดน้ำปิด": /\b(?:liquid cooler|aio)\b|ชุดน้ำ/i,
    "ซิงค์ลม": /\bair cooler\b|ซิงค์ลม/i,
    "พัดลมเคส": /^(?:case fan|fan\b)|พัดลมเคส/i,
    "เกมมิ่งคีย์บอร์ด": (row) => row.type === "keyboard",
    "เกมมิ่งเมาส์": (row) => row.type === "mouse",
    "เกมคอนโทรลเลอร์": /\b(?:controller|gamepad|joystick)\b/i,
    "จอเกมมิ่ง": /\bgaming\b|เกมมิ่ง/i,
    "จอทำงาน": /\b(?:business|office|professional)\b|สำนักงาน/i,
    "จอ 2K / 4K": /\b(?:2k|4k|qhd|wqhd|uhd)\b/i,
    "ออลอินวัน": /\ball[ -]in[ -]one\b|ออลอินวัน/i,
    "มินิพีซี": /\bmini pc\b|มินิพีซี/i,
    "เดสก์ท็อป พีซี": (row) => row.type === "desktop" || row.type === "computer-set",
    "Mechanical Keyboard": /\bmechanical\b|แมคคานิค/i,
    "Wireless Keyboard": /\b(?:wireless|bluetooth|tri[- ]mode)\b|ไร้สาย/i,
    "Keyboard Set": /\b(?:combo|keyboard set|keyboard\s*\+\s*mouse)\b/i,
    "Gaming Mouse": /\bgaming\b|เกมมิ่ง/i,
    "Wireless Mouse": /\b(?:wireless|bluetooth|tri[- ]mode)\b|ไร้สาย/i,
    "Mouse Pad": /\bmouse\s*pad\b/i,
    "แผ่นรองเมาส์": /\bmouse\s*pad\b|แผ่นรองเมาส์/i,
    "ชุดหูฟัง": /\b(?:headset|headphones)\b|หูฟัง/i,
    "ไมโครโฟน": /\bmicrophone\b|ไมโครโฟน/i,
    "เว็บแคม": /^webcam\b|เว็บแคม/i,
    "ลำโพงคอมพิวเตอร์": /\bspeaker\b|ลำโพง/i,
    "Bluetooth Speaker": /^(?=.*\bbluetooth\b)(?=.*(?:speaker|ลำโพง))/i,
    "อุปกรณ์สำรองไฟ": /^ups\b|สำรองไฟ/i,
    "สายเชื่อมต่อ": /\bcable\b|สายเชื่อมต่อ/i,
    "โปรแกรมรักษาความปลอดภัย": /\b(?:antivirus|internet security|endpoint security)\b|ป้องกันไวรัส/i,
    "แท็บเล็ต Android": /\bandroid\b|^(?:samsung galaxy tab|lenovo tab|xiaomi pad)\b/i,
    "แท็บเล็ตสำหรับทำงาน": /\b(?:business|office|professional)\b|สำหรับทำงาน/i,
    "โน้ตบุ๊กเล่นเกม": /\bgaming\b|\b(?:legion|rog|tuf|nitro|katana|loq)\b|เกมมิ่ง/i,
    "โน้ตบุ๊กบางเบา": /\b(?:ultrabook|thin and light|zenbook air|macbook air)\b|บางเบา/i,
    "โน้ตบุ๊กสำหรับองค์กร": /\b(?:business|expertbook|thinkpad|latitude|probook|elitebook)\b|สำหรับองค์กร/i,
    "คอมพิวเตอร์สำหรับบ้าน": /\b(?:home|all[ -]in[ -]one)\b|สำหรับบ้าน/i,
    "คอมพิวเตอร์สำนักงาน": /\b(?:business|office|workstation)\b|สำนักงาน/i,
    "เกมมิ่งเดสก์ท็อป": /\bgaming\b|เกมมิ่ง/i,
    "เซตรายเดือน": /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\d{2}\b/i,
    "เซตโปรโมชั่น": (row) => row.product.original > row.product.price,
    "คอมพร้อมจอ": /(?:พร้อมจอ|\+\s*(?:monitor|จอมอนิเตอร์)|with monitor)/i,
    "จัดสเปกคอมตามงบ": () => true,
    "เลือกอุปกรณ์ด้วยตัวเอง": () => true,
    "ดูชุดคอมแนะนำ": () => true
  };
  const relatedSubcategoryTypes = {
    mouse: { "Mouse Pad": "accessory" },
    gaming: { "แผ่นรองเมาส์": "accessory", "ชุดหูฟัง": "speaker", "ไมโครโฟน": "streaming" },
    accessory: { "เว็บแคม": "streaming" },
    diy: { "ดูชุดคอมแนะนำ": "computer-set" }
  };

  const find = ({ category, subcategory, query } = {}) => {
    const tokens = normalize(query).split(" ").filter(Boolean);
    const rule = Object.hasOwn(subcategoryRules, subcategory) ? subcategoryRules[subcategory] : null;
    const size = category === "monitor" && /^(\d+) นิ้ว$/.exec(subcategory);
    const watts = category === "psu" && /^(\d+) วัตต์$/.exec(subcategory);
    const filterSubcategory = (row) => {
      if (!subcategory || subcategory === "ดูทั้งหมด") return true;
      if (typeof rule === "function") return rule(row);
      if (rule) return rule.test(row.title);
      if (size) return new RegExp(`\\b${size[1]}(?:\\.\\d+)?\\s*(?:inch|นิ้ว|ips|va|tn|oled|")`, "i").test(row.title);
      if (watts) return new RegExp(`\\b${watts[1]}\\s*(?:w(?:att)?\\b|วัตต์)`, "i").test(row.title);
      const term = normalize(subcategory);
      return Boolean(term && row.text.includes(term));
    };
    const related = Object.hasOwn(relatedSubcategoryTypes, category) ? relatedSubcategoryTypes[category] : {};
    const sourceCategory = Object.hasOwn(related, subcategory) ? related[subcategory] : category;
    const matches = rows.filter((row) => (!sourceCategory || matchesCategory(row, sourceCategory))
      && filterSubcategory(row)
      && tokens.every((token) => /^(?:\d+|[a-z]{1,2})$/.test(token) ? row.words.has(token) : row.text.includes(token)));
    const phrase = tokens.join(" ");
    if (phrase) {
      const score = ({ product, title, words }) => {
        if ([product.code, product.id, product.id.replace(/^bundle-/, "")].some((id) => normalize(id) === phrase)) return 3;
        if (normalize(title).includes(phrase)) return 2;
        return tokens.every((token) => words.has(token)) ? 1 : 0;
      };
      matches.sort((a, b) => score(b) - score(a));
    }
    return matches.map((row) => row.product);
  };
  window.JIBProductDiscovery = { find, normalize };
})();
