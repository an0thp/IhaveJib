(() => {
  const externalProduct = /^\/web\/(?:index\.php\/)?product\/readProduct\/(\d+)(?:\/|$)/i;
  const selector = 'a[href*="/readProduct/" i]';

  const localDestination = (link) => {
    if (!URL.canParse(link.href)) return;
    const url = new URL(link.href);
    if (url.protocol !== "https:" || !["jib.co.th", "www.jib.co.th"].includes(url.hostname)) return;
    const id = url.pathname.match(externalProduct)?.[1];
    return id && window.JIBCatalog?.get(id)?.url;
  };

  const rewriteProductLinks = (root) => {
    const links = root.matches?.(selector) ? [root] : root.querySelectorAll(selector);
    for (const link of links) {
      const destination = localDestination(link);
      if (!destination) continue;
      link.href = destination;
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    rewriteProductLinks(document);
    new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes") rewriteProductLinks(record.target);
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) rewriteProductLinks(node);
        }
      }
    }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ["href"]
    });
  });
})();
