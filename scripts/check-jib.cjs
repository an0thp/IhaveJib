const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {parseHTML} = require(process.argv[2]);
const {window} = parseHTML(fs.readFileSync('index.html','utf8'));
window.matchMedia = () => ({ matches: false });
const context=vm.createContext({window,document:window.document,NodeFilter:{SHOW_TEXT:4},console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval:()=>{},getComputedStyle:()=>({})});
for(const file of ['data','jib-snapshot','diy-data','product-catalog','jib-content','main'])vm.runInContext(fs.readFileSync(`js/${file}.js`,'utf8'),context);
vm.runInContext('applyJibContent()',context);
const normalizeTitle = (title) => title.replace(/^\[BY ORDER\]\s*/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
function checkCards() {
  const cards = [...window.document.querySelectorAll('.sc-9450aca3-0')].filter((card) => card.querySelector('h3'));
  for (const card of cards) {
    const href = card.querySelector('a').getAttribute('href');
    const price = card.querySelector('.dXeyHt > span')?.textContent.trim();
    if (!href) {
      assert.equal(card.querySelectorAll('a[href]').length, 0);
      assert.equal(price, 'ไม่พร้อมจำหน่าย');
      assert.ok(card.querySelector('.wishlist-btn')?.disabled);
      assert.equal(card.querySelector('del, .sc-950339a4-0'), null);
      continue;
    }
    const url = new URL(href, 'http://localhost/');
    if (url.origin !== 'http://localhost') {
      assert.match(url.hostname, /^(?:www\.)?jib\.co\.th$/);
      assert.match(url.pathname, /\/readProduct\/\d+(?:\/|$)/);
      assert.equal(price, 'ดูข้อมูลที่ JIB');
      assert.ok(card.querySelector('.wishlist-btn')?.disabled);
      assert.equal(card.querySelector('del, .sc-950339a4-0'), null);
      continue;
    }
    const id = url.searchParams.get('id');
    const product = window.JIBCatalog.get(id);
    assert.ok(product, href);
    assert.equal(card.querySelector('.wishlist-btn')?.dataset.wishlistId, product.id);
    assert.equal(normalizeTitle(card.querySelector('h3').textContent), normalizeTitle(product.title));
    if (price && product.price) assert.equal(Number(price.replace(/[^0-9.]/g, '')), product.price, href);
  }
  return cards.length;
}
const checkedCards = checkCards();
for (const id of ['88495', '87781']) {
  const product = window.JIBCatalog.get(id);
  const link = window.document.querySelector(`#new-arrivals-carousel a[href="${product.url}"]`);
  assert.ok(link, `Missing restored homepage link for ${id}`);
  assert.equal(link.querySelector('img').getAttribute('src'), product.image);
}
vm.runInContext('initPcSetSectionTabs();initNotebookSectionTabs();initDiySectionTabs();initAccessoriesSectionTabs()',context);
for(const label of window.document.querySelectorAll('label.sc-f68a7e42-1,label.sc-c74f6a1c-2')) label.click();
console.log(JSON.stringify({checkedCards, afterTabs: checkCards(), catalogProducts: window.JIBCatalog.products.length}));
