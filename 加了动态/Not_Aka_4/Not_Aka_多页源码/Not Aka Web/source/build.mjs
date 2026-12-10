import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { companyName, products, families, stores, repairItems, support, deliveryRates } from "./catalog.mjs";
import { button, card, facts, familyFor, getProduct, productURL, stock, yen, dateLabel, escape, intro, bread, page } from "./layout.mjs";
import { recruitmentCompany, workplaces, jobs, internshipCourses } from "./recruiting.mjs";

const root = new URL("../", import.meta.url);
const files = new Map();
function add(config) {
  if (files.has(config.url)) throw new Error("Duplicate route: " + config.url);
  files.set(config.url, page(config));
}
const homeCrumb = label => [[label]];
const catalogCrumb = name => [["楽器一覧", "instruments.html"], [name]];
const careerCrumb = name => [["採用情報", "careers.html"], [name]];
const demo = '<p class="meta">以下は授業用のサンプルです。</p>';
const storeURL = store => `stores.html#store-${store.id}`;
const linkedFacts = links => links.length
  ? `<ul class="fact-links" role="list">${links.map(([href, label]) => `<li><a href="${escape(href)}">${escape(label)}</a></li>`).join("")}</ul>`
  : "掲載情報なし";
const storeLinks = locations => linkedFacts(locations.map(store => [storeURL(store), store.name]));

function questions(items) {
  return `<div class="recruit-questions">${items.map(([question, answer]) =>
    `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`
  ).join("")}</div>`;
}

add({
  url: "index.html", title: "楽器の製造・販売・修理", description: `ギターからグランドピアノまで。${companyName}の楽器、修理、会社、採用情報。`,
  extra: "home-page",
  body: `
    <section class="hero resonance-hero" aria-labelledby="title" data-sound="strings">
      <div class="hero-stage"><picture>
        <source srcset="assets/showroom-mobile.webp" media="(max-width: 36rem)" width="972" height="930">
        <img src="assets/showroom.webp" alt="" width="1672" height="941" fetchpriority="high">
      </picture></div>
      <div class="hero-light" aria-hidden="true"></div>
      <canvas class="resonance-field" aria-hidden="true"></canvas>
      <div class="container hero-inner">
        <div class="hero-copy">
          <h1 id="title"><span class="hero-line"><span>ギターから、</span></span><br><span class="hero-line"><span>ピアノまで。</span></span></h1>
          <p class="lead">秦野・平塚で楽器をつくり、販売から修理まで手がけています。</p>
          <div class="actions">${button("instruments.html", "楽器を探す", "primary")}${button("instruments.html?new=1", "新製品を見る")}</div>

        </div>
        <div class="resonance-controls" role="group" aria-label="ステージの演出" hidden>
          <span class="resonance-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
          <div class="resonance-parts" role="group" aria-label="響きのかたち">
            <button type="button" data-voice="strings" aria-pressed="true">ギター</button>
            <button type="button" data-voice="air" aria-pressed="false">サックス</button>
            <button type="button" data-voice="keys" aria-pressed="false">ピアノ</button>
          </div>
          <button class="resonance-toggle" type="button" aria-pressed="false" aria-label="ステージ演出を一時停止" title="ステージ演出を一時停止"><i aria-hidden="true"></i></button>
        </div>
      </div>
    </section>
    <section class="section score-section families-section" aria-labelledby="families-title">
      <div class="container">
        <div class="section-head"><h2 id="families-title">楽器の種類</h2><p>楽器の種類ごとに、モデルや価格を確認できます。</p></div>
        <ul class="family-rail">
          ${families.map(family => `<li><a class="family-link" href="instruments.html?family=${family.id}">
            <img src="assets/${family.image}.webp" width="624" height="630" alt="" loading="lazy">
            <div><h3>${escape(family.name)}</h3><p>${escape(family.description)}</p></div>
          </a></li>`).join("")}
        </ul>
      </div>
    </section>
    <section class="section score-section showcase" aria-labelledby="new-title">
      <div class="container">
        <div class="section-head"><div><h2 id="new-title">新製品</h2><p>発売日や仕様は商品詳細で確認できます。</p></div>${button("instruments.html?new=1", "新製品一覧へ")}</div>
        <div class="product-grid featured-grid">${["fuu", "tsukikage", "en"].map(id => card(getProduct(id))).join("")}</div>
      </div>
    </section>
    <section class="section score-section repair-feature" aria-labelledby="longer-title">
      <div class="container feature-split">
        <div class="feature-media"><img class="feature-photo" src="assets/repair.webp" alt="工房でギターを調整する手元" width="1300" height="975" loading="lazy"></div>
        <div>
          <h2 id="longer-title">修理・メンテナンス</h2>
          <p class="lead">弦の交換から管楽器の調整、ピアノ調律の相談まで。</p>
          ${button("repair.html", "料金・お預かり期間を見る", "primary")}
        </div>
      </div>
    </section>
    <section class="section score-section site-index" aria-labelledby="guide-title">
      <div class="container feature-split">
        <div><h2 id="guide-title">会社・採用のご案内</h2></div>
        <ul class="link-list">
          <li><a href="company.html"><strong>会社概要</strong><span>本社、秦野工場、平塚工場の概要</span></a></li>
          <li><a href="business.html"><strong>法人窓口</strong><span>取り扱い、卸売、修理・保守のご相談</span></a></li>
          <li><a href="careers.html"><strong>採用情報</strong><span>新卒採用と中途採用の募集要項</span></a></li>
        </ul>
      </div>
    </section>`
});

add({
  url: "instruments.html", area: "shop", title: "楽器一覧", description: `${companyName}の楽器一覧。種類、名前、用途、新製品で絞り、モデルを比較できます。`,
  body: `
    ${intro("楽器を探す", "種類・楽器名・用途で探せます。", homeCrumb("楽器一覧"))}
    <section class="catalog-section" aria-labelledby="catalog-title">
      <div class="container">
        <h2 id="catalog-title" class="visually-hidden">商品一覧</h2>
        <form class="catalog-controls" id="catalog-controls" aria-label="楽器の絞り込み" data-js hidden>
          <div class="filters" role="group" aria-label="楽器の種類">
            <button type="button" data-family-filter="all" aria-pressed="true">すべて</button>
            ${families.map(family => `<button type="button" data-family-filter="${family.id}" aria-pressed="false">${family.name}</button>`).join("")}
          </div>
          <div class="filter-fields">
            <label><span>楽器名・用途</span><input type="search" id="instrument-search" placeholder="例：鍵盤ハーモニカ" autocomplete="off"></label>
            <div class="filter-options">
              <label><span>並び順</span><select id="catalog-sort"><option value="default">掲載順</option><option value="low">価格が低い順</option><option value="new">発売日が新しい順</option></select></label>
              <label class="check-label"><input type="checkbox" id="new-only">新製品のみ</label>
            </div>
          </div>
        </form>
        <div class="result-tools">
          <p id="result-count" role="status">${products.length}件の楽器</p><p class="meta">商品情報・価格・在庫は授業用のサンプルです。</p>
        </div>
        <div class="compare-tools" data-compare-tools hidden>
          <div class="actions"><button type="button" class="btn primary compact" data-open-compare disabled>比較する（0 / 2）</button>
          <button type="button" class="quiet" data-clear-compare>選択を解除</button></div>
          <p class="meta compare-note" id="compare-note" role="status"></p>
        </div>
        <div class="product-grid" id="product-grid">${products.map(product => card(product, { compare:true })).join("")}</div>
        <div class="notice" id="empty-results" hidden><p>条件に一致する楽器が見つかりませんでした。</p><button type="button" class="btn secondary" data-reset-filters>絞り込みを解除</button></div>
      </div>
    </section>
    <section class="section site-index"><div class="container feature-split">
      <h2>購入を検討中の方へ</h2>
      <ul class="link-list">
        <li><a href="stores.html#stores"><strong>店頭で試したい</strong><span>取扱店の例と取り扱う楽器</span></a></li>
        <li><a href="stores.html#delivery"><strong>配送を確認したい</strong><span>送料、日数、ピアノの設置配送</span></a></li>
        <li><a href="repair.html"><strong>購入後の修理を相談したい</strong><span>対応する楽器、修理の料金と期間</span></a></li>
      </ul>
    </div>
    </section>`
});

for (const product of products) {
  const family = familyFor(product.family);
  const relatives = [...products.filter(other => other.id !== product.id && other.family === product.family),
    ...products.filter(other => other.id !== product.id && other.family !== product.family)].slice(0, 3);
  const shipping = product.install ? deliveryRates.install : product.large ? deliveryRates.large : deliveryRates.normal;
  const sellers = stores.filter(store => store.productIds.includes(product.id));
  const repairLocations = stores.filter(store => store.repairFamilies.includes(product.family));
  add({
    url: productURL(product.id), area: "shop", title: product.name, description: product.summary,
    body: `
      <section class="product-page"><div class="container">
        ${bread([["楽器一覧", "instruments.html"], [family.name, "instruments.html?family=" + family.id], [product.name]])}
        <div class="product-lead">
          <figure class="detail-plate route-enter"><img src="assets/${product.id}.webp" alt="${escape(product.alt)}" width="624" height="630" fetchpriority="high">
            <button class="quiet photo-button" type="button" data-photo-view data-js hidden>写真を拡大する</button>
          </figure>
          <div class="detail-copy route-enter">
            <h1>${escape(product.name)}</h1>
            <p class="lead product-intro"><span>${escape(product.kind)}${product.fresh ? " ／ 新製品" : ""}</span> ${escape(product.summary)}</p>
            <div class="price-line"><strong class="detail-price num">${yen(product.price)}</strong><span class="meta">税込</span>${stock(product)}</div>
            <div class="actions purchase-actions">
              <button type="button" class="btn primary" data-buy="${product.id}" data-js hidden ${product.stock ? "" : "disabled"}>${product.stock ? "カートに追加" : "入荷待ち"}</button>
              ${button("cart.html", "カートを見る")}
            </div>
            <p class="feedback" id="add-status" role="status"></p>
            <div class="sound-row" data-js hidden>
              <button type="button" class="btn secondary sound-button" data-sound="${product.sound}" aria-pressed="false">
                <span class="sound-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
                <span data-sound-label>音を聴く（合成音）</span>
              </button>
              <button type="button" class="quiet" data-select-compare="${product.id}" aria-pressed="false">比較に選ぶ</button>
              <a class="text-link" href="compare.html">比較ページ</a>
            </div>
            <p class="meta">写真・価格・在庫は授業用のサンプルです。</p>
            <p class="meta">${shipping.text}の目安　${shipping.time}。<a href="#product-support">販売店・修理受付店を確認</a></p>
            <p class="feedback compare-note" id="compare-note" role="status"></p>
          </div>
        </div>
      </div></section>
      <section class="section detail-spec"><div class="container feature-split">
        <h2>仕様・発売日</h2>
        <div>
          ${facts([
            ["種類", escape(product.kind)], ["仕様", escape(product.material)], ["用途", escape(product.use)],
            ["発売日", `<time datetime="${product.released}">${dateLabel(product.released)}</time>`],
            ["配送区分", escape(shipping.text + "（デモ）")], ["配送料の目安", escape(yen(shipping.fee) + "（デモ）")]
          ])}
          <section class="product-support" id="product-support" aria-labelledby="product-support-title">
            <h3 id="product-support-title">販売店・修理受付店</h3>
            ${facts([
              ["販売店", storeLinks(sellers)],
              ["修理対応", repairLocations.length ? "修理受付の対象です。作業内容は点検後に決まります。" : "店頭での修理受付は対象外です。"],
              ["修理受付店", storeLinks(repairLocations)]
            ])}
            <p class="meta">取扱い・受付の例です。 <a href="repair.html">修理料金・期間</a></p>
          </section>
        </div>
      </div></section>
      <section class="section showcase" aria-labelledby="related-title"><div class="container">
        <div class="section-head"><h2 id="related-title">ほかの楽器</h2>${button("instruments.html?family=" + family.id, family.name + "一覧へ")}</div>
        <div class="product-grid featured-grid">${relatives.map(item => card(item)).join("")}</div>
      </div></section>
      <dialog id="photo-dialog" class="photo-dialog" aria-labelledby="photo-title">
        <div class="dialog-line"><h2 id="photo-title">${escape(product.name)}の写真</h2><form method="dialog"><button type="submit" class="quiet">閉じる</button></form></div>
        <img src="assets/${product.id}.webp" alt="${escape(product.alt)}" width="624" height="630" loading="lazy">
      </dialog>`
  });
}

add({
  url: "compare.html", area: "shop", title: "楽器の比較", description: "選択した2点の楽器を、仕様、用途、価格、発売日で比較するページ。",
  body: `
    ${intro("楽器の比較", "仕様、用途、価格、在庫を同じ項目で確認できます。", catalogCrumb("比較"))}
    <section class="content-section"><div class="container" id="comparison-content">
      <div class="notice"><p>楽器一覧か商品詳細で、比較したい楽器を2点選んでください。</p>${button("instruments.html", "楽器一覧へ", "primary")}</div>
    </div></section>`
});

add({
  url: "cart.html", area: "shop", title: "カート", description: "選んだ楽器の数量、小計、配送区分を確認するカート。",
  body: `
    ${intro("カート", "数量と商品小計を確認します。", catalogCrumb("カート"))}
    <section class="content-section"><div class="container" id="cart-content">
      <div class="notice"><p>カートに楽器が入っていません。</p>${button("instruments.html", "楽器一覧へ", "primary")}</div>
    </div></section>`
});

add({
  url: "checkout.html", area: "shop", title: "購入手続き（模擬）", description: "送料、配送日数と支払方法を確認し、模擬注文を確定するページ。",
  body: `
    ${intro("購入手続き（模擬）", "送料、配送日数、支払方法を確認してから模擬注文を行います。", [["カート", "cart.html"], ["購入手続き"]])}
    <section class="content-section"><div class="container" id="checkout-content">
      <div class="commerce-layout">
        <div class="notice"><p>手続きを始めるにはカートに楽器を追加してください。</p>${button("instruments.html", "楽器一覧へ", "primary")}</div>
        <div><h2>購入手続きの流れ</h2><ol class="steps">
          <li>カートで商品と数量を確認する</li>
          <li>送料と配送日数を確認し、支払方法を選ぶ</li>
          <li>注文内容を確認し、模擬注文を確定する</li>
        </ol></div>
      </div>
    </div></section>`
});

add({
  url: "stores.html", area: "stores", title: "購入方法・販売店", description: "オンラインで購入する手順、配送方法、販売店ごとの取扱商品と修理受付の例。",
  body: `
    ${intro("購入方法・販売店", "オンライン購入と、店頭での購入を想定した取扱店情報をご案内します。", homeCrumb("購入方法・販売店"))}
    <section class="section" id="delivery"><div class="container feature-split">
      <div><h2>オンライン購入</h2><p class="lead">カートで数量を確認し、支払方法を選ぶと、模擬注文を体験できます。</p>${button("instruments.html", "楽器を選ぶ", "primary")}</div>
      <div>
        <h3>送料と配送の目安（デモ）</h3>
        ${facts(Object.values(deliveryRates).map(rate => [rate.text, escape(yen(rate.fee) + "／" + rate.time)]))}
        <p class="meta">通常品の送料は注文ごとに、設置配送・大型楽器配送は点数ごとに計算します。</p>
      </div>
    </div></section>
    <section class="section showcase" id="stores"><div class="container feature-split">
      <div><h2>販売店・修理受付店</h2><p>店舗ごとの取扱いと修理受付の例です。</p></div>
      <div>
        ${stores.map(store => {
          const models = store.productIds.map(getProduct);
          const categoryIds = [...new Set(models.map(model => model.family))];
          return `<article class="store-entry" id="store-${store.id}">
            <h3>${escape(store.name)}</h3>
            ${facts([
              ["エリア", escape(store.area)],
              ["取扱カテゴリ", linkedFacts(categoryIds.map(id => [`instruments.html?family=${id}`, familyFor(id).name]))],
              ["取扱商品", linkedFacts(models.map(model => [productURL(model.id), model.name]))],
              ["修理対象", escape(store.repairFamilies.map(id => familyFor(id).name).join("、"))],
              ["修理受付", escape(store.intake)]
            ])}
          </article>`;
        }).join("")}
      </div>
    </div></section>`
});

add({
  url: "repair.html", area: "repair", title: "修理・メンテナンス", description: "楽器の修理対象、料金、期間、相談方法。",
  body: `
    <section class="route-head route-enter"><div class="container">
      ${bread(homeCrumb("修理・メンテナンス"))}
      <div class="feature-split repair-head">
        <div><h1>修理・<wbr><span>メンテナンス</span></h1><p class="lead">使い続けたい楽器の調整を、工房に相談できます。</p>${button("repair-request.html", "修理を相談する", "primary")}</div>
        <img class="feature-photo" src="assets/repair.webp" alt="工房でギターの弦を調整している手元" width="1300" height="975" fetchpriority="high">
      </div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-head"><h2>料金と期間の目安</h2><p>作業内容は、楽器の状態を確認してから決まります。表示は税込のデモ料金です。</p></div>
      <dl class="service-rows">
        ${repairItems.map(([kind, task, price, time]) => `<div><dt><strong>${kind}</strong><span>${task}</span></dt>
          <dd><span class="num">${price}</span><span>${time}</span></dd></div>`).join("")}
      </dl>
    </div></section>
    <section class="section repair-feature"><div class="container feature-split">
      <div><h2>申し込み方法</h2><div class="actions">${button("repair-request.html", "修理相談のページへ", "primary")}${button("stores.html#stores", "修理受付店を見る")}</div></div>
      <ol class="steps">
        <li><strong>楽器と症状を伝える</strong><span>種類と、気になる箇所をまとめます。</span></li>
        <li><strong>見積もりと期間を確認する</strong><span>症状に応じた作業内容を確認します。</span></li>
        <li><strong>預け方を決める</strong><span>持ち込みか配送かを窓口で相談します。</span></li>
      </ol>
    </div></section>`
});

function memoForm(type) {
  const form = support[type];
  return `<section class="section"><div class="container memo-layout">
    <div><h2>相談内容</h2><p>ここで内容を確認し、控えを端末に保存できます。</p></div>
    <div>
      <form class="stacked-form" data-memo="${type}" data-js hidden>
        <label><span>${form.label}（必須）</span><select name="topic" required><option value="">選択してください</option>
          ${form.topics.map(topic => `<option>${escape(topic)}</option>`).join("")}</select></label>
        <label><span>${form.hint}（任意）</span><textarea name="message" rows="5" maxlength="250" aria-describedby="memo-hint"></textarea></label>
        <p class="meta" id="memo-hint">個人情報は入力せず、デモ用の内容を記入してください。</p>
        <button class="btn primary" type="submit">相談内容を確認する</button>
      </form>
      <noscript><p>控えを作成するには、ブラウザーでJavaScriptを有効にします。</p></noscript>
      <div id="memo-review" class="notice" hidden></div>
      <p class="feedback" id="memo-status" role="status"></p>
    </div>
  </div></section>`;
}

add({
  url: "repair-request.html", area: "repair", title: "修理のご相談", description: "修理したい楽器の種類と症状をまとめ、デモ用の控えを作ります。",
  body: `
    ${intro("修理のご相談", "楽器の種類と症状を入力して、授業用の相談メモを作成します。", [["修理", "repair.html"], ["修理のご相談"]], button("repair.html", "料金と期間を確認する"))}
    ${memoForm("repair")}`
});

add({
  url: "company.html", area: "company", title: "会社概要", description: `楽器製造・販売・修理業の${companyName}の会社概要、事業内容と法人窓口。`,
  body: `
    ${intro("会社概要", "本社と秦野・平塚の両工場を拠点に、楽器の開発・製造から、販売後の修理まで手がけています。", homeCrumb("会社概要"))}
    <section class="section"><div class="container feature-split">
      <div><h2>事業と会社情報</h2><p>楽器の取り扱いや卸売、修理・保守の連携は、法人窓口で相談できます。</p>${button("business.html", "法人窓口へ", "primary")}</div>
      ${facts([
        ["会社名", `<span class="company-wordmark" lang="en">${escape(companyName)}</span>`], ["社長名", "高野 雄喜"],
        ["業種", "楽器製造・販売・修理業"], ["主な業務", "楽器の開発・製造・販売（オンライン販売を含む）、修理・メンテナンス"],
        ["従業員数", recruitmentCompany.employeeCount], ["拠点", '本社、秦野工場、平塚工場<br><a href="#locations">拠点情報を見る</a>'],
        ["創業", '<time datetime="1994-12">1994年12月</time>'], ["資本金", "1億6,000万円"], ["年商", recruitmentCompany.annualSales]
      ], "company-facts")}
    </div></section>
    <section class="section site-index" id="locations"><div class="container feature-split">
      <h2>拠点情報</h2>
      <div>
        ${facts([
          ["本社", '営業・管理、法人取引の窓口。<a href="business.html">法人窓口を見る</a>'],
          ["秦野工場", "楽器・自社ブランドパーツの製造、出荷前の調整。"],
          ["平塚工場", "楽器の製造、修理・メンテナンス。"]
        ])}
        <p class="meta">拠点の役割は授業用の設定です。</p>
      </div>
    </div></section>
    <section class="section site-index"><div class="container feature-split">
      <h2>各事業のご案内</h2>
      <ul class="link-list">
        <li><a href="instruments.html"><strong>楽器の販売</strong><span>製品の種類・仕様・価格を確認する</span></a></li>
        <li><a href="repair.html"><strong>修理・メンテナンス</strong><span>対応する楽器や作業内容を確認する</span></a></li>
        <li><a href="careers.html"><strong>採用情報</strong><span>製造・調整、修理の募集要項を確認する</span></a></li>
      </ul>
    </div></section>`
});

add({
  url: "business.html", area: "company", title: "法人窓口", description: "製品の取り扱い、卸売、修理・保守の提携についての法人相談窓口。",
  body: `
    ${intro("法人窓口", "製品の取り扱い、卸売、修理・保守の提携についてご相談いただけます。", [["会社概要", "company.html"], ["法人窓口"]], button("company.html", "会社概要へ") + button("company.html#locations", "本社・工場を見る"))}
    ${memoForm("business")}`
});

add({
  url: "careers.html", area: "careers", title: "採用情報", description: "インターンシップ、募集中の職種、採用に関する会社情報と勤務地。",
  body: `
    <header class="route-head route-enter recruit-hero"><div class="container">
      ${bread(homeCrumb("採用情報"))}
      <div class="feature-split">
        <div class="route-head-copy">
          <h1>採用情報</h1>
          <p class="lead">楽器の製造・修理や販売、Webサイトづくりに関わる仕事を紹介します。</p>
          <div class="actions">${button("internships.html", "インターンシップを見る", "primary")}${button("#openings", "募集中の職種を見る")}
            <a class="text-link" href="#work-information">会社情報・勤務地を見る</a>
          </div>
        </div>
        <img class="recruit-hero-photo" src="assets/recruiting-workshop.webp" width="1200" height="800" alt="楽器の工房でギターを確認する技術担当者と企画担当者（イメージ）" fetchpriority="high">
      </div>
    </div></header>
    <section class="section" id="openings"><div class="container">
      <div class="section-head"><div><h2>募集中の職種</h2><p>${jobs.length}職種の仕事内容、応募条件・待遇・勤務地を確認できます。</p></div></div>
      <div class="career-choices recruitment-grid">
        ${jobs.map(job => `<div>
          <h3>${escape(job.name)}</h3>
          <p class="meta">${escape(job.track)} ／ ${escape(job.location)}</p>
          <p>${escape(job.summary)}</p>
          <a class="btn secondary" href="${job.url}" aria-label="${escape(job.name)}の募集要項を見る">募集要項を見る</a>
        </div>`).join("")}
      </div>
      <p class="meta recruitment-note">授業用の募集例です。</p>
    </div></section>
    <section class="section showcase" id="work-information"><div class="container feature-split">
      <div><h2>会社情報・勤務地</h2>${button("company.html", "会社概要を見る")}</div>
      ${facts([
        ["年商（売上高）", recruitmentCompany.annualSales],
        ["従業員数", recruitmentCompany.employeeCount],
        ["勤務地", `<ul class="workplace-list" role="list">${Object.values(workplaces).map(place =>
          `<li>${escape(place)}<span>${jobs.filter(job => job.location === place).map(job => escape(job.name)).join("、")}</span></li>`
        ).join("")}</ul>`]
      ])}
    </div></section>
    <section class="section" id="selection"><div class="container feature-split">
      <div><h2>選考の流れ</h2><p>必要書類と締切は職種ごとの募集要項で確認できます。</p>${button("#openings", "職種ごとの募集要項を見る")}</div>
      <ol class="steps">
        <li><strong>募集要項を確認</strong><span>仕事内容と応募条件を読み、希望する職種を選びます。</span></li>
        <li><strong>書類を準備</strong><span>履歴書を用意し、職種に応じて卒業見込証明書や職務経歴書をそろえます。</span></li>
        <li><strong>面接</strong><span>書類選考の後、取り組んだことや希望する仕事についてお話しします。</span></li>
      </ol>
    </div></section>
    <section class="section site-index"><div class="container feature-split">
      <h2>採用についてのよくある質問</h2>
      ${questions([
        ["楽器の演奏経験は必要ですか？", "Web・UIデザイン職やECコンテンツ制作職では、演奏経験は応募条件に含まれません。修理や接客など、職種ごとの経験条件は募集要項に記載しています。"],
        ["授業の課題を制作例として使えますか？", "Web・UIデザイン職とECコンテンツ制作職では、授業で作った画面、写真、文章などを任意で添えられます。"],
        ["インターンシップ情報はどこで確認できますか？", "採用情報からインターンシップを開くと、各コースの日程、体験内容と申込方法を確認できます。"]
      ])}
    </div></section>`
});

for (const job of jobs) add({
  url: job.url, area: "careers", title: job.name, description: job.name + "の募集要項と応募方法。",
  body: `
    ${intro(job.name, `${job.track} ／ ${job.location}`, careerCrumb(job.name),
      button("#requirements", "募集要項を見る", "primary") + button("careers.html#openings", "募集中の職種へ戻る"))}
    <section class="section" id="requirements"><div class="container feature-split">
      <div><h2>募集要項</h2>${demo}</div>
      ${facts([
        ["募集職種", escape(job.name)], ["仕事内容", escape(job.summary)],
        [job.conditionLabel || "応募条件", escape(job.conditions)], ["勤務地", escape(job.location)],
        ["待遇", escape(job.terms)], ["必要書類", escape(job.documents)],
        ["応募締切", job.deadline ? `<time datetime="${job.deadline}">${dateLabel(job.deadline)}</time>（例）` : "随時（例）"]
      ])}
    </div></section>
    <section class="section showcase"><div class="container feature-split">
      <h2>仕事の具体例</h2>
      ${facts(job.responsibilities.map(([task, detail]) => [task, escape(detail)]))}
    </div></section>
    <section class="section site-index"><div class="container feature-split">
      <div><h2>応募方法</h2><p>このページは応募手順を確認するための教材です。</p>${button(...job.related)}</div>
      <ol class="steps">
        <li><strong>募集要項を確認</strong><span>職種や応募条件を確認します。</span></li>
        <li><strong>応募書類を準備</strong><span>必要書類と締切を確認します。</span></li>
        <li><strong>採用窓口へ提出</strong><span>書類選考と面接の案内を受ける流れです。</span></li>
      </ol>
    </div></section>`
});

const courseURL = course => `internship-${course.id}.html`;
const entryURL = course => `internship-entry.html?course=${course.id}`;
const internshipCrumb = name => [["採用情報", "careers.html"], ["インターンシップ", "internships.html"], [name]];
const courseDuration = course => course.days === 1 ? "1日" : `${course.days}日間`;
const courseListURL = "internships.html#courses";

function courseDates({start, end}) {
  const dates = [[start, dateLabel(start)]];
  if (start !== end) {
    const sameMonth = start.slice(0, 7) === end.slice(0, 7);
    dates.push([end, sameMonth ? `${Number(end.slice(-2))}日` : dateLabel(end)]);
  }
  return dates;
}

const scheduleMarkup = course => courseDates(course).map(([date, label]) => `<time datetime="${date}">${label}</time>`).join("〜");
const scheduleText = course => courseDates(course).map(([, label]) => label).join("〜");
const courseMonth = course => String(Number(course.start.slice(5, 7)));
const courseLength = course => course.days === 1 ? "day" : course.days >= 5 ? "week" : "short";
const offeredLengths = new Set(internshipCourses.map(courseLength));
const lengthOptions = [["day", "1日"], ["short", "2〜4日"], ["week", "5日以上"]].filter(([value]) => offeredLengths.has(value));

add({
  url: "internships.html", area: "careers", title: "インターンシップ", description: "インターンシップのコース、開催日程、参加方法。", script: "internship-list.js",
  body: `
    ${intro("インターンシップ", "体験したい仕事からコースを選び、開催日程と申込方法を確認できます。", careerCrumb("インターンシップ"))}
    <section class="section course-list" id="courses" aria-labelledby="courses-title"><div class="container">
      <div class="section-head"><h2 id="courses-title">開催コース</h2><p>対象は大学・大学院・専門学校などに在学中の方です。</p></div>
      <form class="course-filters filter-fields" id="internship-filters" aria-label="開催コースの絞り込み" hidden>
        <label><span>開催月</span><select name="month"><option value="">すべて</option>
          ${[...new Set(internshipCourses.map(courseMonth))].sort((a, b) => Number(a) - Number(b)).map(month => `<option value="${month}">${month}月</option>`).join("")}
        </select></label>
        <label><span>日数</span><select name="duration"><option value="">すべて</option>
          ${lengthOptions.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
        </select></label>
        <label><span>体験形式</span><select name="format"><option value="">すべて</option>
          ${[...new Set(internshipCourses.map(course => course.format))].map(format => `<option>${escape(format)}</option>`).join("")}
        </select></label>
        <button class="quiet" type="reset">絞り込みを解除</button>
      </form>
      <p class="course-results meta" id="internship-count" role="status">${internshipCourses.length}件のコース</p>
      <div class="career-choices recruitment-grid internship-grid">
        ${internshipCourses.map(course => `<div data-internship-course="${course.id}" data-month="${courseMonth(course)}" data-duration="${courseLength(course)}" data-format="${escape(course.format)}">
          <h3>${escape(course.name)}</h3>
          <p>${escape(course.summary)}</p>
          ${facts([
            ["開催期間", scheduleMarkup(course)], ["日数", courseDuration(course)], ["体験形式", escape(course.format)], ["会場", escape(course.location)]
          ])}
          <a class="btn secondary" href="${courseURL(course)}" aria-label="${escape(course.name)}の内容・日程を見る">内容・日程を見る</a>
        </div>`).join("")}
      </div>
      <p class="notice" id="internship-empty" hidden>条件に合うコースが見つかりません。開催月・日数・体験形式のいずれかを変更してください。</p>
      <p class="meta recruitment-note">コースと日程は授業用の設定です。</p>
    </div></section>
    <section class="section showcase"><div class="container feature-split">
      <h2>参加前によくある質問</h2>
      ${questions([
        ["楽器を演奏したことがなくても参加できますか？", "参加できます。演奏経験は参加条件に含まれていません。専攻を問わず、大学・大学院・専門学校などに在学中の方が対象です。"],
        ["持ち物や準備することはどこにありますか？", "コースの詳細にある「参加前の準備」で、事前課題や持ち物を確認できます。"],
        ["申し込むコースはどう選びますか？", "コースの詳細からエントリーへ進むと、そのコースが申込画面に表示されます。別のコースにする場合は一覧から選び直せます。"]
      ])}
    </div></section>`
});

for (const course of internshipCourses) add({
  url: courseURL(course), area: "careers", title: course.name, description: course.summary,
  body: `
    ${intro(course.name, course.summary, internshipCrumb(course.name),
      button("#how-to-apply", "申込方法を見る", "primary") + button(courseListURL, "コース一覧へ"))}
    <section class="section" aria-labelledby="course-schedule"><div class="container feature-split">
      <div><h2 id="course-schedule">開催日程・対象</h2>${demo}</div>
      ${facts([
        ["開催期間", scheduleMarkup(course)], ["日数・時間", `${courseDuration(course)} ／ ${escape(course.time)}`],
        ...(course.attendance ? [["参加方法", escape(course.attendance)]] : []),
        ["会場", escape(course.location)], ["体験形式", escape(course.format)],
        ["参加対象", "大学・大学院・専門学校などに在学中の方（専攻不問）"]
      ])}
    </div></section>
    <section class="section showcase" aria-labelledby="course-activities"><div class="container feature-split">
      <h2 id="course-activities">体験内容</h2>
      ${facts(course.activities.map(([timing, activity]) => [timing, escape(activity)]))}
    </div></section>
    <section class="section" aria-labelledby="course-preparation"><div class="container feature-split">
      <h2 id="course-preparation">参加前の準備</h2>
      ${facts([
        ["事前に考えること", escape(course.preparation)], ["持ち物", escape(course.belongings)],
        ["作成するもの", escape(course.outcome)]
      ])}
    </div></section>
    <section class="section site-index" id="how-to-apply"><div class="container feature-split">
      <div><h2>申込方法</h2><p>エントリーは授業用のシミュレーションです。</p>${button(entryURL(course), "このコースにエントリーする", "primary")}</div>
      <ol class="steps">
        <li><strong>エントリーフォームを開く</strong><span>表示されたコース名と開催期間を確認します。</span></li>
        <li><strong>学校名と連絡先などを入力する</strong><span>必須項目にテスト用の情報を入力し、「エントリー内容を確認する」を選びます。</span></li>
        <li><strong>内容を確認して送信する</strong><span>「送信する」を選び、「エントリー完了」が表示されたら終了です。</span></li>
      </ol>
    </div></section>`
});

const entrySchools = ["東海大学", "神奈川大学", "関東学院大学"];
const entryFieldLabel = (label, required = true) =>
  `<span class="entry-field-label">${escape(label)}<span class="entry-field-tag${required ? " required" : ""}">${required ? "必須" : "任意"}</span></span>`;
const entryReviewFields = [
  ["course", "コース"], ["dates", "開催期間"], ["applicant", "応募者名"], ["school", "学校名"],
  ["faculty", "学部・学科"], ["year", "学年"], ["email", "メールアドレス"], ["inquiry", "お問い合わせ内容"]
];

add({
  url: "internship-entry.html", area: "careers", title: "インターンシップのエントリー",
  description: "選んだインターンシップのコースに授業用のエントリーを行います。", script: "internship-entry.js",
  body: `
    ${intro("エントリー", "コースを確認し、応募者情報と連絡先を入力します。", internshipCrumb("エントリー"))}
    <section class="content-section"><div class="container feature-split entry-layout">
      <div class="entry-progress"><h2>エントリーの流れ</h2>
        <ol class="entry-steps" aria-label="エントリーの進み具合" role="list"><li aria-current="step">入力</li><li>確認</li><li>完了</li></ol>
      </div>
      <div>
        <section class="entry-state notice" id="entry-choose-course" aria-labelledby="choose-course-heading">
          <h2 id="choose-course-heading">申し込むコースを選ぶ</h2>
          <p>コース一覧から希望するコースを開いて、エントリーに進んでください。</p>
          ${button(courseListURL, "コース一覧を見る", "primary")}
        </section>
        <form class="stacked-form entry-form" id="internship-entry" method="post" aria-labelledby="entry-heading" hidden>
          <h2 id="entry-heading">申込内容</h2>
          <div class="entry-course-summary">
            <p class="meta">選択したコース</p>
            <h3 id="entry-course-name"></h3>
            <p id="entry-course-dates"></p>
            <p class="meta" id="entry-course-location"></p>
            <a class="text-link" href="${courseListURL}">コースを変更する</a>
          </div>
          <p class="meta" id="entry-demo-note">授業用です。名前やメールアドレスはテスト用の情報を入力してください。</p>
          <label>${entryFieldLabel("応募者名")}<input name="applicant" type="text" maxlength="60" autocomplete="off" placeholder="例：山田 太郎" aria-describedby="entry-demo-note" required></label>
          <label>${entryFieldLabel("学校名")}<select id="entry-school" name="school" aria-controls="entry-other-school" required><option value="">学校を選択してください</option>
            ${entrySchools.map(school => `<option>${escape(school)}</option>`).join("")}
            <option value="other">その他の学校（手入力）</option>
          </select></label>
          <label id="entry-other-school">${entryFieldLabel("その他の学校名")}
            <input name="otherSchool" type="text" maxlength="100" autocomplete="off" placeholder="例：○○大学" aria-required="true" aria-errormessage="entry-school-error">
            <span class="entry-school-error" id="entry-school-error" role="alert" hidden>学校名を入力してください。</span>
          </label>
          <label>${entryFieldLabel("学部・学科")}<input name="faculty" type="text" maxlength="100" autocomplete="off" placeholder="例：情報理工学部 情報メディア学科" required></label>
          <label>${entryFieldLabel("学年")}<select name="year" required><option value="">学年を選択してください</option>
            ${["1年", "2年", "3年", "4年", "大学院", "その他"].map(year => `<option>${year}</option>`).join("")}
          </select></label>
          <label>${entryFieldLabel("メールアドレス")}<input name="email" type="email" maxlength="254" autocomplete="off" placeholder="student@example.com" aria-describedby="entry-demo-note" required></label>
          <label>${entryFieldLabel("お問い合わせ内容", false)}<textarea name="inquiry" rows="4" maxlength="500" aria-describedby="entry-inquiry-limit"></textarea>
            <span class="meta" id="entry-inquiry-limit">500文字以内</span>
          </label>
          <button class="btn primary" type="submit">エントリー内容を確認する</button>
        </form>
        <noscript><p>エントリーを試すには、ブラウザーでJavaScriptを有効にしてください。</p></noscript>
        <section class="entry-state notice" id="entry-review" aria-labelledby="review-heading" hidden>
          <h2 id="review-heading" tabindex="-1">エントリー内容の確認</h2>
          ${facts(entryReviewFields.map(([key, label]) => [label, `<span id="review-${key}" data-entry-answer="${key}"></span>`]))}
          <p class="meta">送信は授業用のシミュレーションです。</p>
          <div class="actions"><button class="btn primary" id="confirm-entry" type="button">送信する</button><button class="btn secondary" id="edit-entry" type="button">入力を修正する</button></div>
        </section>
        <section class="entry-state notice" id="entry-complete" aria-labelledby="complete-heading" hidden>
          <h2 id="complete-heading" tabindex="-1">エントリー完了</h2>
          <p id="completed-course"></p><p>授業用の模擬送信が完了しました。</p>
          ${button(courseListURL, "コース一覧へ戻る", "primary")}
        </section>
      </div>
    </div></section>`
});

await Promise.all([...files].map(([filename, html]) => fs.writeFile(new URL(filename, root), html, "utf8")));
const entryCourses = internshipCourses.map(course => ({
  id: course.id, name: course.name, dates: `${scheduleText(course)}（${courseDuration(course)}）`, location: course.location
}));
const dataset = { companyName, products, families, support, deliveryRates, entryCourses, routes: [...files.keys()] };
const dataJS = "window.nodoShop = " + JSON.stringify(dataset, null, 2).replace(/</g, "\\u003c") + ";\n";
await fs.writeFile(new URL("shop-data.js", root), dataJS, "utf8");
console.log(`Built ${files.size} Japanese HTML pages in ${fileURLToPath(root)}.`);
