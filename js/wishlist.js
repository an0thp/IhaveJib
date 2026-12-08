(() => {
  const key = "jibWishlist";
  const selector = "[data-wishlist-id]";
  const read = () => {
    try {
      const items = window.JIBAccount.current() ? window.JIBAccount.get("wishlist", [])
        : JSON.parse(localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(items) ? items.map(String) : []);
    } catch {
      return new Set();
    }
  };

  const save = (saved) => {
    if (window.JIBAccount.current()) window.JIBAccount.set("wishlist", [...saved]);
    else localStorage.setItem(key, JSON.stringify([...saved]));
    window.dispatchEvent(new Event("jib-wishlist-changed"));
  };
  const render = (root, saved = read()) => {
    const buttons = root.matches?.(selector) ? [root] : root.querySelectorAll(selector);
    for (const button of buttons) {
      const pressed = saved.has(button.dataset.wishlistId);
      button.classList.toggle("is-active", pressed);
      button.setAttribute("aria-pressed", String(pressed));
      if (button.id === "product-wishlist") {
        const icon = pressed ? "♥" : "♡";
        if (button.textContent !== icon) button.textContent = icon;
      }
    }
  };

  const bind = (notify) => {
    render(document);
    document.addEventListener("click", (event) => {
      const button = event.target.closest(selector);
      if (!button || button.disabled) return;
      const id = button.dataset.wishlistId;
      const saved = read();
      const added = !saved.delete(id);
      if (added) saved.add(id);
      try {
        save(saved);
      } catch {
        notify("ไม่สามารถบันทึกรายการโปรดได้");
        return;
      }
      render(document, saved);
      notify(added ? "เพิ่มสินค้าลงในรายการโปรดแล้ว" : "นำสินค้าออกจากรายการโปรดแล้ว");
    });
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key?.endsWith(":wishlist") || event.key === null) render(document);
    });
    window.addEventListener("jib-account-changed", () => render(document));
    window.addEventListener("pageshow", () => render(document));
    new MutationObserver((records) => {
      const saved = read();
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) render(node, saved);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  };

  window.JIBWishlist = {
    bind,
    ids: () => [...read()],
    remove(id) {
      const saved = read();
      if (saved.delete(id)) save(saved);
    }
  };
})();
