(() => {
  "use strict";
  const shop = window.nodoShop;
  if (!shop) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const record = id => records.get(id);
  const records = new Map(shop.products.map(product => [product.id, product]));
  const routes = new Set(shop.routes);
  const currency = new Intl.NumberFormat("ja-JP");
  const yen = value => currency.format(value) + "円";
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const formatDate = value => {
    const [year, month, day] = value.split("-").map(Number);
    return year + "年" + month + "月" + day + "日";
  };
  const control = (href, label, style = "secondary") =>
    `<a class="btn ${style}" href="${escape(href)}">${escape(label)}</a>`;
  const facts = rows => `<dl class="facts">${rows.map(([label, value]) =>
    `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // Keep saved baskets and comparisons available after the company name change.
  const storageKey = "nodo-aka-shop-v3";
  const headerCounters = $$("[data-cart-count]");
  const emptyCheckout = $("#checkout-content")?.innerHTML;
  const originals = new WeakMap();
  let state = loadState();
  let orderFinished = false;
  let payment = "";

  document.documentElement.classList.add("motion-ready");
  $$("[data-js]").forEach(element => { element.hidden = false; });

  function cleanState(value, requireVersion = true) {
    if (!value || !Number.isSafeInteger(value.version) || value.version < (requireVersion ? 1 : 0)) return null;
    const cart = {};
    for (const [id, amount] of Object.entries(value.cart || {})) {
      const product = record(id);
      if (product && Number.isInteger(amount) && amount > 0 && amount <= product.stock) cart[id] = amount;
    }
    const compare = Array.isArray(value.compare)
      ? [...new Set(value.compare.filter(id => records.has(id)))].slice(0, 2) : [];
    return { version: value.version, cart, compare };
  }

  function readLocationState() {
    const encoded = new URL(location.href).searchParams.get("bag");
    if (!encoded || encoded.length > 350) return null;
    const [version, items = "", comparison = ""] = encoded.split("~");
    if (!/^[a-z0-9]+$/u.test(version)) return null;
    const cart = Object.fromEntries(items.split(",").filter(Boolean).map(item => {
      const [id, count] = item.split(".");
      return [id, Number(count)];
    }));
    return cleanState({ version: parseInt(version, 36), cart, compare: comparison.split(",").filter(Boolean) });
  }

  function loadState() {
    const empty = { version: 0, cart: {}, compare: [] };
    let latest = readLocationState() || empty;
    for (const kind of ["localStorage", "sessionStorage"]) {
      try {
        const saved = cleanState(JSON.parse(window[kind].getItem(storageKey)));
        if (saved && saved.version > latest.version) latest = saved;
      } catch {}
    }
    return latest;
  }

  function encodeState() {
    const cart = Object.entries(state.cart).map(([id, count]) => id + "." + count).join(",");
    return state.version.toString(36) + "~" + cart + "~" + state.compare.join(",");
  }

  function trackLinks(root = document) {
    if (!state.version || location.protocol !== "file:") return;
    for (const anchor of $$("a[href]", root)) {
      const original = originals.get(anchor) || anchor.getAttribute("href");
      if (!original || !routes.has(original.split(/[?#]/u)[0])) continue;
      originals.set(anchor, original);
      anchor.setAttribute("href", routed(original));
    }
  }

  function routed(original) {
    if (!state.version || location.protocol !== "file:") return original;
    const target = new URL(original, location.href);
    target.searchParams.set("bag", encodeState());
    return target.pathname.split("/").pop() + target.search + target.hash;
  }

  function showCount() {
    const count = Object.values(state.cart).reduce((sum, n) => sum + n, 0);
    headerCounters.forEach(element => { element.textContent = count; });
  }

  function persist() {
    for (const kind of ["localStorage", "sessionStorage"]) {
      try { window[kind].setItem(storageKey, JSON.stringify(state)); } catch {}
    }
    if (state.version && location.protocol === "file:") {
      const locationURL = new URL(location.href);
      locationURL.searchParams.set("bag", encodeState());
      try { history.replaceState(history.state, "", locationURL.href); } catch {}
    }
    showCount();
    updateCompareButtons();
    trackLinks();
  }

  function changed() {
    state.version = Math.max(Date.now(), state.version + 1);
    persist();
  }

  function restoreOverview() {
    const current = loadState();
    if (current.version <= state.version) return;
    state = current;
    persist();
    renderCurrentPage();
  }
  window.addEventListener("pageshow", restoreOverview);
  window.addEventListener("storage", event => { if (event.key === storageKey) restoreOverview(); });

  const catalog = $("#product-grid");
  const filterFields = $("#catalog-controls");
  const queryField = $("#instrument-search");
  const freshField = $("#new-only");
  const sortField = $("#catalog-sort");
  const pageParams = new URL(location.href).searchParams;
  const selectedFamily = pageParams.get("family") || "all";
  let family = shop.families.some(group => group.id === selectedFamily) ? selectedFamily : "all";
  const normalize = value => value.normalize("NFKC").toLocaleLowerCase("ja").trim();
  let catalogCards = new Map();

  function refreshCatalogue(animate = false) {
    if (!catalog) return;
    const query = normalize(queryField.value).split(/\s+/u);
    const items = [...shop.products];
    if (sortField.value === "low") items.sort((a, b) => a.price - b.price);
    if (sortField.value === "new") items.sort((a, b) => b.released.localeCompare(a.released));
    let count = 0;
    for (const item of items) {
      const card = catalogCards.get(item.id);
      const matches = (family === "all" || item.family === family)
        && (!freshField.checked || item.fresh)
        && query.every(word => normalize([item.name, item.kind, item.use, item.material, item.keywords].join(" ")).includes(word));
      const arrives = matches && card.hidden;
      card.hidden = !matches;
      if (matches) count++;
      if (arrives && animate && !reduce.matches) card.animate(
        [{ opacity: .58, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 280, easing: "ease-out" }
      );
    }
    const currentIds = [...catalog.children].map(card => card.dataset.productCard).join(",");
    if (currentIds !== items.map(item => item.id).join(",")) items.forEach(item => catalog.append(catalogCards.get(item.id)));
    $("#result-count").textContent = count + "件の楽器";
    $("#empty-results").hidden = count !== 0;
    for (const control of $$("[data-family-filter]", filterFields)) {
      control.setAttribute("aria-pressed", String(control.dataset.familyFilter === family));
    }
    const address = new URL(location.href);
    const filters = {
      family: family === "all" ? "" : family,
      q: queryField.value.trim(),
      new: freshField.checked ? "1" : "",
      sort: sortField.value === "default" ? "" : sortField.value,
    };
    for (const [key, value] of Object.entries(filters)) {
      if (value) address.searchParams.set(key, value);
      else address.searchParams.delete(key);
    }
    if (address.href !== location.href) {
      try { history.replaceState(history.state, "", address.href); } catch {}
    }
  }

  if (catalog) {
    catalogCards = new Map($$("[data-product-card]", catalog).map(card => [card.dataset.productCard, card]));
    queryField.value = pageParams.get("q") || "";
    freshField.checked = pageParams.get("new") === "1";
    const initialSort = pageParams.get("sort");
    if (["low", "new"].includes(initialSort)) sortField.value = initialSort;
    filterFields.addEventListener("submit", event => event.preventDefault());
    queryField.addEventListener("input", () => refreshCatalogue());
    freshField.addEventListener("change", () => refreshCatalogue(true));
    sortField.addEventListener("change", () => refreshCatalogue(true));
    refreshCatalogue();
  }

  function updateCompareButtons() {
    for (const control of $$("[data-select-compare]")) {
      control.setAttribute("aria-pressed", String(state.compare.includes(control.dataset.selectCompare)));
    }
    const launch = $("[data-open-compare]");
    if (launch) {
      $("[data-compare-tools]").hidden = state.compare.length === 0;
      launch.disabled = state.compare.length !== 2;
      launch.textContent = "比較する（" + state.compare.length + " / 2）";
    }
  }

  function toggleCompare(id) {
    if (state.compare.includes(id)) state.compare = state.compare.filter(value => value !== id);
    else if (state.compare.length < 2) state.compare.push(id);
    else {
      $("#compare-note").textContent = "比較できるのは2点までです。選択済みの楽器を外してください。";
      return;
    }
    changed();
    $("#compare-note").textContent = state.compare.length === 2 ? "2点を比較できます。" : "";
  }

  function renderCompare() {
    const target = $("#comparison-content");
    if (!target) return;
    const items = state.compare.map(record);
    if (items.length !== 2) {
      target.innerHTML = `<div class="notice"><p>${items.length ? escape(items[0].name) + " を選択中です。もう1点選んでください。" : "楽器一覧か商品詳細で、比較したい楽器を2点選んでください。"}</p>${control("instruments.html", "楽器一覧へ", "primary")}</div>`;
    } else {
      const row = (label, fn) => `<tr><th scope="row">${label}</th>${items.map(item => "<td>" + escape(fn(item)) + "</td>").join("")}</tr>`;
      target.innerHTML = `<table class="compare-table">
        <caption class="visually-hidden">選択した楽器の比較</caption>
        <thead><tr><th scope="col">項目</th>${items.map(item => '<th scope="col"><a href="product-' + item.id + '.html">' + escape(item.name) + '</a></th>').join("")}</tr></thead>
        <tbody>${row("種類", item => item.kind)}${row("価格（税込）", item => yen(item.price))}${row("在庫", item => item.stock ? "在庫あり" : "入荷待ち")}
        ${row("仕様", item => item.material)}${row("用途", item => item.use)}${row("発売日", item => formatDate(item.released))}</tbody>
      </table><div class="actions trailing-actions">${control("instruments.html", "楽器一覧へ", "primary")}</div>`;
    }
    trackLinks(target);
  }

  function entries() {
    return Object.entries(state.cart).map(([id, amount]) => ({ item: record(id), amount }));
  }

  function orderTotals() {
    const lines = entries();
    const subtotal = lines.reduce((sum, {item, amount}) => sum + item.price * amount, 0);
    const rates = shop.deliveryRates;
    const counts = {
      normal: lines.some(({item}) => !item.large && !item.install) ? 1 : 0,
      large: lines.filter(({item}) => item.large).reduce((n, line) => n + line.amount, 0),
      install: lines.filter(({item}) => item.install).reduce((n, line) => n + line.amount, 0)
    };
    const shipping = Object.keys(counts).filter(key => counts[key]).map(key => ({
      label: rates[key].text, fee: rates[key].fee * counts[key], time: rates[key].time
    }));
    return { subtotal, shipping, total: subtotal + shipping.reduce((n, line) => n + line.fee, 0) };
  }

  function summaryMarkup() {
    const summary = orderTotals();
    return `<aside class="order-summary"><h2>注文金額</h2>${facts([
      ["商品小計（税込）", yen(summary.subtotal)],
      ...summary.shipping.map(line => [line.label + "（デモ）", yen(line.fee)]),
      ["合計", yen(summary.total)]
    ])}
    <div class="delivery"><h3>配送の目安</h3><ul>${summary.shipping.map(line =>
      "<li>" + escape(line.label) + "　" + escape(line.time) + "</li>").join("")}</ul></div></aside>`;
  }

  function renderCart() {
    const target = $("#cart-content");
    if (!target) return;
    const lines = entries();
    if (!lines.length) {
      target.innerHTML = `<div class="notice"><p>カートに楽器が入っていません。</p>${control("instruments.html", "楽器を探す", "primary")}</div><p class="feedback" id="cart-feedback" role="status"></p>`;
      trackLinks(target);
      return;
    }
    const rows = lines.map(({item, amount}) => `<li class="cart-row">
      <img src="assets/${item.id}.webp" alt="" width="64" height="64">
      <div><a href="product-${item.id}.html"><strong>${escape(item.name)}</strong></a><p class="meta num">単価 ${yen(item.price)}</p></div>
      <div class="quantity"><button type="button" data-quantity="${item.id}" data-delta="-1" aria-label="${escape(item.name)}の数量を減らす">−</button>
        <output class="num" aria-label="数量">${amount}</output>
        <button type="button" data-quantity="${item.id}" data-delta="1" aria-label="${escape(item.name)}の数量を増やす"${amount === item.stock ? " disabled" : ""}>＋</button>
      </div>
      <strong class="line-total num">${yen(item.price * amount)}</strong>
      <button class="quiet" type="button" data-remove="${item.id}" aria-label="${escape(item.name)}を削除する">削除</button>
    </li>`).join("");
    target.innerHTML = `<div class="commerce-layout">
      <div><h2>選択した楽器</h2><ul class="cart-list">${rows}</ul><p class="feedback" id="cart-feedback" role="status"></p>
        <div class="actions trailing-actions">${control("checkout.html", "購入手続きへ", "primary")}${control("instruments.html", "買い物を続ける")}</div></div>
      ${summaryMarkup()}
    </div>`;
    trackLinks(target);
  }

  function renderCheckout(step = "payment") {
    const target = $("#checkout-content");
    if (!target || orderFinished) return;
    if (!entries().length) {
      target.innerHTML = emptyCheckout;
      trackLinks(target);
      return;
    }
    const items = entries().map(({item, amount}) => "<li>" + escape(item.name) + " × " + amount + "</li>").join("");
    const form = `<h2>支払方法</h2><p>模擬注文では、カード番号や配送先の入力は不要です。</p>
      <form class="stacked-form" id="checkout-form"><label><span>支払方法（模擬）</span>
        <select name="payment" required><option value="">選択してください</option>
          ${["クレジットカード", "銀行振込"].map(method => `<option${payment === method ? " selected" : ""}>${method}</option>`).join("")}
        </select></label>
        <div class="actions"><button class="btn primary" type="submit">注文内容を確認する</button>${control("cart.html", "カートに戻る")}</div>
      </form>`;
    const review = `<div class="commerce-layout checkout-review">
      <div class="checkout-items"><h2 id="checkout-stage" tabindex="-1">注文内容の確認</h2>
        <ul class="order-items">${items}</ul><p>支払方法　${escape(payment)}（模擬）</p></div>
      ${summaryMarkup()}
      <div class="actions checkout-confirm"><button class="btn primary" type="button" data-order-confirm>模擬注文を確定する</button>
        <button class="btn secondary" type="button" data-edit-payment>支払方法を変更</button></div>
    </div>`;
    target.innerHTML = step === "review" ? review : `<div class="commerce-layout"><div>${form}</div>${summaryMarkup()}</div>`;
    trackLinks(target);
  }

  function finishOrder() {
    if (orderFinished || !payment || !entries().length) return;
    const total = orderTotals().total;
    orderFinished = true;
    state.cart = {};
    changed();
    const target = $("#checkout-content");
    target.innerHTML = `<div class="notice completion"><h2 tabindex="-1" id="order-success">購入シミュレーション完了</h2>
      <p>模擬注文の確認まで完了しました。支払いと配送は発生しません。</p>
      <strong class="price num">${yen(total)}</strong>${control("instruments.html", "楽器一覧に戻る", "primary")}</div>`;
    trackLinks(target);
    $("#order-success").focus();
  }

  function renderCurrentPage() {
    renderCompare();
    renderCart();
    renderCheckout();
    for (const button of $$("[data-buy]")) {
      const product = record(button.dataset.buy);
      const full = (state.cart[product.id] || 0) >= product.stock;
      button.disabled = full;
      button.textContent = !product.stock ? "入荷待ち" : full ? "在庫分を追加済み" : "カートに追加";
    }
  }

  let memo = null;
  function reviewMemo(form) {
    const type = form.dataset.memo;
    const config = shop.support[type];
    const submitted = new FormData(form);
    const topic = String(submitted.get("topic"));
    const message = String(submitted.get("message") || "").trim();
    if (!config.topics.includes(topic)) return;
    memo = { config, topic, message, form };
    const review = $("#memo-review");
    review.innerHTML = `<h3 tabindex="-1">相談内容の確認</h3>
      <p class="meta">デモ用の控えです。窓口への送信は行われません。</p>
      ${facts([[config.label, topic], [config.hint, message || "未入力"]])}
      <div class="actions"><button class="btn primary" type="button" data-save-memo>控えを保存する</button>
      <button class="btn secondary" type="button" data-edit-memo>内容を修正する</button></div>`;
    review.hidden = false;
    form.hidden = true;
    $("h3", review).focus();
  }

  function saveMemo() {
    if (!memo) return;
    const {config, topic, message} = memo;
    const body = [shop.companyName + " 相談メモ（授業用）", config.label + "　" + topic, config.hint + "　" + (message || "未入力")].join("\r\n");
    const anchor = document.createElement("a");
    anchor.href = "data:text/plain;charset=utf-8," + encodeURIComponent("\uFEFF" + body);
    anchor.download = config.filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    $("#memo-status").textContent = "控えのダウンロードを開始しました。";
  }

  const voices = {
    pluck: [196, [1,.45,.14,.08], .018, .65], electric: [164.81,[1,.6,.28,.22],.026,.66],
    nylon: [196,[1,.30,.16,.05],.02,.75], bass: [82.41,[1,.53,.2,.09],.027,.68],
    strings: [293.66,[1,.29,.35,.18],.12,.8], cello: [130.81,[1,.37,.28,.12],.14,.83],
    reed: [220,[1,.4,.51,.18],.09,.72], brass: [261.63,[1,.48,.56,.25],.06,.65],
    flute: [392,[1,.17,.05,.02],.085,.7], melodica: [261.63,[1,.48,.19,.12],.07,.62],
    piano: [261.63,[1,.25,.19,.1],.015,.75], digital: [293.66,[1,.21,.06,.15],.013,.65],
    drums: [73.42,[1,.22,.12,.11],.008,.32], cajon: [98,[1,.4,.33,.14],.007,.28]
  };
  let audioContext;
  let playback;

  function stopSound() {
    if (!playback) return;
    window.clearTimeout(playback.timer);
    playback.oscillators.forEach(oscillator => { try { oscillator.stop(); } catch {} });
    playback.button.setAttribute("aria-pressed", "false");
    $("[data-sound-label]", playback.button).textContent = "音を聴く（合成音）";
    playback = null;
  }

  async function sound(button) {
    if (playback) { stopSound(); return; }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audioContext ||= new Audio();
      await audioContext.resume();
      if (!button.isConnected || playback) return;
      const [base, partials, attack, length] = voices[button.dataset.sound];
      const coefficients = Float32Array.from([0, ...partials]);
      const wave = audioContext.createPeriodicWave(new Float32Array(coefficients.length), coefficients);
      const now = audioContext.currentTime + .035;
      const oscillators = [1, 1.25, 1.5].map((ratio, n) => {
        const instrument = audioContext.createOscillator();
        const volume = audioContext.createGain();
        const start = now + n * .48;
        instrument.frequency.value = base * ratio;
        instrument.setPeriodicWave(wave);
        volume.gain.setValueAtTime(.0001, start);
        volume.gain.exponentialRampToValueAtTime(.10, start + attack);
        volume.gain.exponentialRampToValueAtTime(.0001, start + length);
        instrument.connect(volume).connect(audioContext.destination);
        instrument.start(start);
        instrument.stop(start + length);
        return instrument;
      });
      button.setAttribute("aria-pressed", "true");
      $("[data-sound-label]", button).textContent = "合成音を停止";
      playback = { button, oscillators, timer: setTimeout(stopSound, 1950) };
    } catch {
      $("#add-status").textContent = "このブラウザーでは音を再生できませんでした。";
    }
  }

  document.addEventListener("invalid", event => {
    if (event.target.matches("select[required]")) event.target.setCustomValidity("選択してください。");
  }, true);
  document.addEventListener("change", event => {
    if (event.target.matches("select[required]")) event.target.setCustomValidity("");
  });
  document.addEventListener("submit", event => {
    if (event.target.matches("[data-memo]")) {
      event.preventDefault();
      reviewMemo(event.target);
    }
    if (event.target.id === "checkout-form") {
      event.preventDefault();
      const selected = new FormData(event.target).get("payment");
      if (!["クレジットカード", "銀行振込"].includes(selected)) return;
      payment = selected;
      renderCheckout("review");
      $("#checkout-stage")?.focus();
    }
  });

  document.addEventListener("click", event => {
    const action = event.target.closest("button");
    if (!action) return;
    if (action.matches("[data-family-filter]")) {
      family = action.dataset.familyFilter;
      refreshCatalogue(true);
    } else if (action.matches("[data-reset-filters]")) {
      family = "all";
      queryField.value = "";
      freshField.checked = false;
      sortField.value = "default";
      refreshCatalogue(true);
      queryField.focus();
    } else if (action.matches("[data-select-compare]")) {
      toggleCompare(action.dataset.selectCompare);
    } else if (action.matches("[data-clear-compare]")) {
      state.compare = [];
      changed();
      $("#compare-note").textContent = "比較選択を解除しました。";
      queryField.focus();
    } else if (action.matches("[data-open-compare]")) {
      location.href = routed("compare.html");
    } else if (action.matches("[data-buy]")) {
      const item = record(action.dataset.buy);
      if ((state.cart[item.id] || 0) >= item.stock) return;
      state.cart[item.id] = (state.cart[item.id] || 0) + 1;
      changed();
      renderCurrentPage();
      $("#add-status").textContent = item.name + " をカートに追加しました。数量 " + state.cart[item.id] + "点。";
    } else if (action.matches("[data-quantity], [data-remove]")) {
      const id = action.dataset.quantity || action.dataset.remove;
      const amount = action.dataset.remove ? 0 : state.cart[id] + Number(action.dataset.delta);
      if (amount > record(id).stock) return;
      if (amount > 0) state.cart[id] = amount; else delete state.cart[id];
      changed();
      renderCart();
      const replacement = $$("[data-quantity]").find(button =>
        button.dataset.quantity === id && button.dataset.delta === action.dataset.delta && !button.disabled);
      if (replacement) replacement.focus();
      else $("#cart-content a")?.focus();
      $("#cart-feedback").textContent = amount > 0 ? "数量を " + amount + " に変更しました。" : "商品をカートから削除しました。";
    } else if (action.matches("[data-edit-payment]")) {
      renderCheckout();
      $("#checkout-form select")?.focus();
    } else if (action.matches("[data-order-confirm]")) {
      finishOrder();
    } else if (action.matches("[data-save-memo]")) {
      saveMemo();
    } else if (action.matches("[data-edit-memo]") && memo) {
      $("#memo-review").hidden = true;
      $("#memo-status").textContent = "";
      memo.form.hidden = false;
      $("select", memo.form).focus();
    } else if (action.matches("[data-sound]")) {
      sound(action);
    } else if (action.matches("[data-photo-view]")) {
      $("#photo-dialog").showModal();
    }
  });

  window.addEventListener("pagehide", stopSound);
  persist();
  renderCurrentPage();
})();
