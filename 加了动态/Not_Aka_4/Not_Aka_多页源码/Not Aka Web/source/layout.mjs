import { companyName, families, products } from "./catalog.mjs";

export const yen = value => new Intl.NumberFormat("ja-JP").format(value) + "円";
export const dateLabel = value => {
  const [year, month, day] = value.split("-").map(Number);
  return `${year}年${month}月${day}日`;
};
export const escape = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

const nav = [
  ["instruments.html", "楽器を探す", "shop"], ["stores.html", "購入方法・販売店", "stores"],
  ["repair.html", "修理", "repair"], ["company.html", "会社概要", "company"],
  ["careers.html", "採用情報", "careers"]
];

export const button = (url, label, kind = "secondary") =>
  `<a class="btn ${kind}" href="${escape(url)}">${escape(label)}</a>`;
export const stock = product =>
  `<span class="stock ${product.stock ? "available" : "waiting"}">${product.stock ? "在庫あり" : "入荷待ち"}</span>`;
export const productURL = id => `product-${id}.html`;
export const familyFor = id => families.find(family => family.id === id);
export const getProduct = id => products.find(product => product.id === id);

export function facts(rows, extra = "") {
  return `<dl class="facts ${extra}">${rows.map(([label, value]) =>
    `<div><dt>${escape(label)}</dt><dd>${value}</dd></div>`
  ).join("")}</dl>`;
}

export function card(product, { compare = false } = {}) {
  return `<article class="product-card" data-product-card="${product.id}">
    <a class="product-link" href="${productURL(product.id)}">
      <div class="product-plate">
        <img src="assets/${product.id}.webp" alt="${escape(product.alt)}" width="624" height="630" loading="lazy">
        ${product.fresh ? '<span class="plate-note">新製品</span>' : ""}
      </div>
      <div class="product-name"><h3>${escape(product.name)}</h3><span class="detail-cue">詳細を見る</span></div>
    </a>
    <p class="meta product-kind">${escape(product.kind)}</p>
    <div class="price-line"><strong class="price num">${yen(product.price)}</strong>${stock(product)}</div>
    ${compare ? `<button class="quiet compare-toggle" type="button" data-select-compare="${product.id}" aria-pressed="false" aria-label="${escape(product.name)} を比較に選ぶ" data-js hidden>比較に選ぶ</button>` : ""}
  </article>`;
}

export function bread(crumbs) {
  return `<nav class="bread" aria-label="現在の位置"><ol>
    <li><a href="index.html">ホーム</a></li>
    ${crumbs.map(([name, url]) => url
      ? `<li><a href="${escape(url)}">${escape(name)}</a></li>`
      : `<li aria-current="page">${escape(name)}</li>`).join("")}
  </ol></nav>`;
}

export function intro(title, description, crumbs, actions = "") {
  return `<header class="route-head route-enter">
    <div class="container">
      ${bread(crumbs)}
      <div class="route-head-copy">
        <h1>${escape(title)}</h1>
        <p class="lead">${escape(description)}</p>
        ${actions ? `<div class="actions">${actions}</div>` : ""}
      </div>
    </div>
  </header>`;
}

function header({ url, area }) {
  const links = nav.map(([target, label, group]) => {
    const current = target === url ? ' aria-current="page"' : group === area ? ' aria-current="location"' : "";
    return `<a href="${target}"${current}>${label}</a>`;
  }).join("");
  return `<header class="site-header">
    <div class="container header-inner">
      <a class="wordmark" href="index.html" aria-label="${escape(companyName)} ホーム">
        <img src="assets/mark.svg" width="31" height="31" alt=""><span class="wordmark-name" lang="en">${escape(companyName)}</span>
      </a>
      <nav class="desktop-nav" aria-label="メインメニュー">${links}</nav>
      <div class="header-actions">
        <a class="cart-link" href="cart.html"${url === "cart.html" ? ' aria-current="page"' : ""}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l1.5 12h-17L5 8Z M9 9V6a3 3 0 1 1 6 0v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
          カート <span data-cart-count class="num">0</span>
        </a>
        <details class="mobile-menu">
          <summary>メニュー</summary>
          <nav aria-label="モバイルメニュー">${links}<a href="business.html">法人のお問い合わせ</a></nav>
        </details>
      </div>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="container footer-grid">
    <div>
      <a class="footer-wordmark" href="index.html" lang="en">${escape(companyName)}</a>
      <p class="meta">授業用の架空サイトです。商品画像や価格、採用情報はサンプルです。</p>
    </div>
    <nav class="footer-nav" aria-label="フッターメニュー">
      <a href="instruments.html">楽器一覧</a><a href="instruments.html?new=1">新製品</a>
      <a href="stores.html">購入方法・販売店</a><a href="repair.html">修理・メンテナンス</a>
      <a href="company.html">会社概要</a><a href="business.html">法人窓口</a>
      <a href="graduate.html">新卒採用</a><a href="mid-career.html">中途採用</a>
    </nav>
  </div></footer>`;
}

export function page({ title, description, url, area = "", body, extra = "", script = "" }) {
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#0e0c10">
  <title>${escape(title)}｜${escape(companyName)}</title>
  <link rel="icon" href="assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="styles.css">${url === "index.html" ? '\n  <link rel="stylesheet" href="home-motion.css">' : ""}
  <script src="shop-data.js" defer></script>
  <script src="app.js" defer></script>${url === "index.html" ? '\n  <script src="home-motion.js" defer></script>' : ""}${script ? `\n  <script src="${escape(script)}" defer></script>` : ""}
</head>
<body class="${extra}" data-page="${escape(url)}">
  <a class="skip-link" href="#main">本文へ移動</a>
  ${header({ url, area })}
  <main id="main" tabindex="-1">${body}</main>
  ${footer()}
</body>
</html>
`;
}
