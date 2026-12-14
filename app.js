(async () => {
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = "hemani-basket-v2";
  const LANG_KEY = "hemani-lang";

  /* ---------- load the catalog (edited from /admin) ---------- */
  let PRODUCTS = [], SECTIONS = [];
  try {
    const res = await fetch("data/catalog.json", { cache: "no-store" });
    const data = await res.json();
    PRODUCTS = data.products || [];
    SECTIONS = data.sections || [];
  } catch (e) {
    $("grid").innerHTML = '<p class="empty">Could not load the product list. Please refresh the page.</p>';
  }
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const secById = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

  /* ---------- page text in 3 languages ---------- */
  const T = {
    en: {
      "nav.home": "Home", "nav.about": "About", "nav.menu": "Menu", "nav.shop": "Shop", "nav.contact": "Contact", "nav.basket": "My Basket",
      "hero.pill": "Kirana Delivery Service",
      "hero.title": "Make healthy<br />life with {fresh}<br />grocery", "hero.fresh": "fresh",
      "hero.lead": "Your neighbourhood kirana, now on wheels. Hemani Tradelinks brings rations, masala, stove parts, tools and daily essentials straight to you — fresh, honest and on time.",
      "hero.cta": "Shop Now",
      "how.1": "Add items to your basket", "how.2": "Choose size and quantity", "how.3": "Send your order on WhatsApp",
      "card.fresh": "100% Fresh", "card.fresh2": "Quality checked daily", "card.fast": "Fast Delivery", "card.fast2": "Dukan at your doorstep",
      "shop.pill": "Our Dukan", "shop.title": "Choose your items", "shop.sub": "Pick a size, add to your basket and send it on WhatsApp. Sajju Bhai confirms the final price and delivery.",
      "shop.search": "Search onion, dal, tel…", "shop.empty": "No items match your search.",
      "shop.sections": "Shop by section", "shop.hint": "Tap a section to open it. Tap more than one to see them together.",
      "shop.showing": "Showing", "shop.clear": "Show all", "shop.items": "items",
      "foot.tag": "Chalti Firti Dukan — your kirana store on wheels.", "foot.orders": "Orders & enquiries:",
      "cart.title": "Your Basket", "cart.empty": "Your basket is empty.", "cart.start": "Start shopping →", "cart.total": "Total items",
      "cart.est": "Estimated total", "cart.estNote": "+ {n} item(s) priced on WhatsApp",
      "form.name": "Your name", "form.namePh": "Your full name",
      "form.boat": "Boat name", "form.boatPh": "If ordering for a boat",
      "form.addr": "Delivery address / location", "form.addrPh": "House / jetty / area, landmark",
      "form.note": "Note", "form.notePh": "e.g. deliver after 5 pm", "form.opt": "(optional)",
      "form.send": "Send Order on WhatsApp",
      "form.fine": "Your order goes to <b>Sajju Bhai</b> on WhatsApp (+91 70216 20198). He confirms the final price and delivery.",
      "add": "Add", "added": "added to basket", "ask": "Price on WhatsApp", "per": "per", "size": "Choose size / type",
      "items": (n) => `${n} item${n === 1 ? "" : "s"}`,
    },
    hi: {
      "nav.home": "होम", "nav.about": "हमारे बारे में", "nav.menu": "मेनू", "nav.shop": "दुकान", "nav.contact": "संपर्क", "nav.basket": "मेरी टोकरी",
      "hero.pill": "किराना होम डिलीवरी",
      "hero.title": "{fresh} राशन,<br />सेहतमंद<br />ज़िंदगी", "hero.fresh": "ताज़ा",
      "hero.lead": "आपकी अपनी किराना दुकान, अब पहियों पर। हेमानी ट्रेडलिंक्स राशन, मसाले, स्टोव का सामान, औज़ार और रोज़ की ज़रूरत की चीज़ें सीधे आप तक पहुँचाता है।",
      "hero.cta": "सामान चुनें",
      "how.1": "सामान टोकरी में डालें", "how.2": "साइज़ और मात्रा चुनें", "how.3": "WhatsApp पर ऑर्डर भेजें",
      "card.fresh": "100% ताज़ा", "card.fresh2": "रोज़ जाँच के साथ", "card.fast": "जल्दी डिलीवरी", "card.fast2": "दुकान आपके दरवाज़े पर",
      "shop.pill": "हमारी दुकान", "shop.title": "अपना सामान चुनें", "shop.sub": "साइज़ चुनें, टोकरी में डालें और WhatsApp पर भेजें। सज्जू भाई आख़िरी दाम और डिलीवरी बताएँगे।",
      "shop.search": "प्याज़, दाल, तेल खोजें…", "shop.empty": "कोई सामान नहीं मिला।",
      "shop.sections": "विभाग के अनुसार ख़रीदें", "shop.hint": "किसी विभाग पर टैप करें। एक से ज़्यादा चुन सकते हैं।",
      "shop.showing": "दिखा रहे हैं", "shop.clear": "सब दिखाएँ", "shop.items": "सामान",
      "foot.tag": "चलती फिरती दुकान — पहियों पर आपकी किराना दुकान।", "foot.orders": "ऑर्डर और पूछताछ:",
      "cart.title": "आपकी टोकरी", "cart.empty": "आपकी टोकरी खाली है।", "cart.start": "सामान चुनें →", "cart.total": "कुल सामान",
      "cart.est": "अंदाज़न कुल", "cart.estNote": "+ {n} सामान का दाम WhatsApp पर",
      "form.name": "आपका नाम", "form.namePh": "पूरा नाम",
      "form.boat": "बोट का नाम", "form.boatPh": "अगर बोट के लिए ऑर्डर है",
      "form.addr": "डिलीवरी का पता / जगह", "form.addrPh": "घर / जेट्टी / इलाका, निशानी",
      "form.note": "नोट", "form.notePh": "जैसे: शाम 5 बजे के बाद", "form.opt": "(वैकल्पिक)",
      "form.send": "WhatsApp पर ऑर्डर भेजें",
      "form.fine": "आपका ऑर्डर <b>सज्जू भाई</b> के WhatsApp (+91 70216 20198) पर जाएगा। आख़िरी दाम और डिलीवरी वही बताएँगे।",
      "add": "डालें", "added": "टोकरी में डाला", "ask": "दाम WhatsApp पर", "per": "प्रति", "size": "साइज़ / प्रकार चुनें",
      "items": (n) => `${n} सामान`,
    },
    gu: {
      "nav.home": "હોમ", "nav.about": "અમારા વિશે", "nav.menu": "મેનુ", "nav.shop": "દુકાન", "nav.contact": "સંપર્ક", "nav.basket": "મારી ટોપલી",
      "hero.pill": "કરિયાણા હોમ ડિલિવરી",
      "hero.title": "{fresh} કરિયાણું,<br />તંદુરસ્ત<br />જીવન", "hero.fresh": "તાજું",
      "hero.lead": "તમારી પોતાની કરિયાણાની દુકાન, હવે પૈડાં પર. હેમાની ટ્રેડલિંક્સ રાશન, મસાલા, સ્ટવનો સામાન, ઓજારો અને રોજિંદી જરૂરિયાતની વસ્તુઓ સીધી તમારા સુધી પહોંચાડે છે.",
      "hero.cta": "સામાન પસંદ કરો",
      "how.1": "સામાન ટોપલીમાં ઉમેરો", "how.2": "સાઇઝ અને જથ્થો પસંદ કરો", "how.3": "WhatsApp પર ઓર્ડર મોકલો",
      "card.fresh": "100% તાજું", "card.fresh2": "રોજ તપાસેલું", "card.fast": "ઝડપી ડિલિવરી", "card.fast2": "દુકાન તમારા બારણે",
      "shop.pill": "અમારી દુકાન", "shop.title": "તમારો સામાન પસંદ કરો", "shop.sub": "સાઇઝ પસંદ કરો, ટોપલીમાં ઉમેરો અને WhatsApp પર મોકલો. સજ્જુ ભાઈ છેલ્લો ભાવ અને ડિલિવરી જણાવશે.",
      "shop.search": "કાંદા, દાળ, તેલ શોધો…", "shop.empty": "કોઈ સામાન મળ્યો નહીં.",
      "shop.sections": "વિભાગ પ્રમાણે ખરીદો", "shop.hint": "વિભાગ પર ટેપ કરો. એકથી વધુ પસંદ કરી શકો છો.",
      "shop.showing": "બતાવીએ છીએ", "shop.clear": "બધું બતાવો", "shop.items": "વસ્તુ",
      "foot.tag": "ચાલતી ફરતી દુકાન — પૈડાં પર તમારી કરિયાણાની દુકાન.", "foot.orders": "ઓર્ડર અને પૂછપરછ:",
      "cart.title": "તમારી ટોપલી", "cart.empty": "તમારી ટોપલી ખાલી છે.", "cart.start": "સામાન પસંદ કરો →", "cart.total": "કુલ સામાન",
      "cart.est": "અંદાજિત કુલ", "cart.estNote": "+ {n} વસ્તુનો ભાવ WhatsApp પર",
      "form.name": "તમારું નામ", "form.namePh": "પૂરું નામ",
      "form.boat": "બોટનું નામ", "form.boatPh": "જો બોટ માટે ઓર્ડર હોય",
      "form.addr": "ડિલિવરીનું સરનામું / જગ્યા", "form.addrPh": "ઘર / જેટી / વિસ્તાર, નિશાની",
      "form.note": "નોંધ", "form.notePh": "દા.ત. સાંજે 5 પછી", "form.opt": "(વૈકલ્પિક)",
      "form.send": "WhatsApp પર ઓર્ડર મોકલો",
      "form.fine": "તમારો ઓર્ડર <b>સજ્જુ ભાઈ</b> ના WhatsApp (+91 70216 20198) પર જશે. છેલ્લો ભાવ અને ડિલિવરી એ જ જણાવશે.",
      "add": "ઉમેરો", "added": "ટોપલીમાં ઉમેર્યું", "ask": "ભાવ WhatsApp પર", "per": "દીઠ", "size": "સાઇઝ / પ્રકાર પસંદ કરો",
      "items": (n) => `${n} વસ્તુ`,
    },
  };

  let lang = "en";
  try { lang = localStorage.getItem(LANG_KEY) || "en"; } catch (e) {}
  if (!T[lang]) lang = "en";
  const t = (k) => T[lang][k] ?? T.en[k];

  const UNDERLINE = '<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16C60 4 150 2 216 12" fill="none" stroke="#141414" stroke-width="5" stroke-linecap="round"/></svg>';

  /* ---------- helpers ---------- */
  const fmt = (n) => String(Math.round(n * 100) / 100);
  const rs = (n) => "₹" + Math.round(n * 100) / 100;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const unitName = (u, l = lang) => (UNITS[u] || {})[l] || u;
  const nm = (x) => (x.name && (x.name[lang] || x.name.en)) || "";
  const otherNames = (p) => ["en", "hi", "gu"].filter((l) => l !== lang).map((l) => p.name[l]).filter(Boolean).join(" · ");
  const keyOf = (id, oi) => `${id}:${oi}`;
  const parseKey = (k) => { const [id, oi] = k.split(":"); return { p: byId[id], o: byId[id] && byId[id].options[+oi], oi: +oi }; };
  const productImg = (p, oi) => (p.options[oi] && p.options[oi].img) || (p.options.find((o) => o.img) || {}).img || "";
  const priceText = (o) => (o.price == null ? `<span class="ask">${esc(t("ask"))}</span>` : `<b>${rs(o.price)}</b> <span>/ ${esc(unitName(o.unit))}</span>`);

  /* ---------- state ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { cart = {}; }
  for (const k of Object.keys(cart)) if (!parseKey(k).o) delete cart[k];
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {} };
  const chosen = {}; // product id -> chosen option index
  let openSecs = new Set(); // empty = all sections
  let query = "";

  function setQty(k, qty) {
    qty = Math.round(qty * 100) / 100;
    if (qty <= 0) delete cart[k]; else cart[k] = qty;
    save();
    renderGrid(); renderCart();
  }
  const add = (k) => { const { o } = parseKey(k); setQty(k, cart[k] ? cart[k] + o.step : 1); };
  const sub = (k) => { const { o } = parseKey(k); setQty(k, (cart[k] || 0) - o.step); };

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $("heroTitle").innerHTML = t("hero.title").replace("{fresh}", `<span class="fresh">${t("hero.fresh")}${UNDERLINE}</span>`);
    document.querySelectorAll("#langSwitch [data-lang]").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
    renderSections(); renderGrid(); renderCart();
  }

  /* ---------- section tiles (tap to open; tap several to combine) ---------- */
  function renderSections() {
    const count = (id) => PRODUCTS.filter((p) => p.cat === id).length;
    $("sections").innerHTML = SECTIONS.map((s) => `
      <button class="sec${openSecs.has(s.id) ? " on" : ""}" data-sec="${s.id}" aria-pressed="${openSecs.has(s.id)}">
        <span class="sec-img"><img src="${esc(s.img)}" alt="" loading="lazy" /></span>
        <span class="sec-name">${esc(nm(s))}</span>
        <span class="sec-count">${count(s.id)} ${esc(t("shop.items"))}</span>
        <span class="tick" aria-hidden="true">✓</span>
      </button>`).join("");
    const bar = $("secBar");
    bar.hidden = openSecs.size === 0;
    bar.innerHTML = openSecs.size
      ? `<span>${esc(t("shop.showing"))}:</span> ${[...openSecs].map((id) => `<button class="pill-x" data-sec="${id}">${esc(nm(secById[id]))} ✕</button>`).join("")}
         <button class="clear" data-clear>${esc(t("shop.clear"))}</button>`
      : "";
  }

  /* ---------- product grid, grouped section-wise ---------- */
  function card(p) {
    const oi = chosen[p.id] || 0;
    const o = p.options[oi];
    const k = keyOf(p.id, oi);
    const qty = cart[k] || 0;
    const img = productImg(p, oi);
    const pic = img ? `<img src="${esc(img)}" alt="${esc(nm(p))}" loading="lazy" />` : `<span class="emoji" aria-hidden="true">${p.emoji || "🛒"}</span>`;
    const inBasket = p.options.reduce((n, _, i) => n + (cart[keyOf(p.id, i)] ? 1 : 0), 0);
    const opts = p.options.length > 1
      ? `<div class="opts" role="radiogroup" aria-label="${esc(t("size"))}">${p.options.map((x, i) =>
          `<button class="opt${i === oi ? " on" : ""}${cart[keyOf(p.id, i)] ? " has" : ""}" data-opt="${p.id}" data-i="${i}" role="radio" aria-checked="${i === oi}">${esc(x.label)}</button>`).join("")}</div>`
      : `<div class="opts single"><span class="opt on">${esc(o.label)}</span></div>`;
    return `<article class="card${qty ? " in" : ""}">
      <div class="pic">${pic}${inBasket ? `<span class="badge">${inBasket}</span>` : ""}</div>
      <div class="info">
        <h4>${esc(nm(p))}</h4>
        <p class="alt">${esc(otherNames(p))}</p>
      </div>
      ${opts}
      <p class="price">${priceText(o)}</p>
      ${qty
        ? `<div class="stepper"><button data-sub="${k}" aria-label="−">−</button><span>${fmt(qty)} ${esc(unitName(o.unit))}</span><button data-add="${k}" aria-label="+">+</button></div>`
        : `<button class="add" data-add="${k}">${esc(t("add"))} <b>+</b></button>`}
    </article>`;
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const match = (p) => !q || Object.values(p.name).some((n) => n.toLowerCase().includes(q)) || p.options.some((o) => o.label.toLowerCase().includes(q));
    const secs = SECTIONS.filter((s) => openSecs.size === 0 || openSecs.has(s.id));
    let total = 0;
    const html = secs.map((s) => {
      const list = PRODUCTS.filter((p) => p.cat === s.id && match(p));
      total += list.length;
      if (!list.length) return "";
      return `<section class="group" id="sec-${s.id}">
        <h3 class="group-title"><img src="${esc(s.img)}" alt="" />${esc(nm(s))}<span>${list.length}</span></h3>
        <div class="grid">${list.map(card).join("")}</div>
      </section>`;
    }).join("");
    $("grid").innerHTML = html;
    $("emptyMsg").hidden = total > 0;
  }

  /* ---------- basket drawer ---------- */
  function totals() {
    let sum = 0, unpriced = 0;
    for (const [k, q] of Object.entries(cart)) {
      const { o } = parseKey(k);
      if (o.price == null) unpriced++; else sum += o.price * q;
    }
    return { sum, unpriced };
  }

  function renderCart() {
    const keys = Object.keys(cart);
    const n = keys.length;
    $("basketCount").hidden = n === 0;
    $("basketCount").textContent = n;
    $("cartEmpty").hidden = n > 0;
    $("orderForm").hidden = n === 0;
    $("totalItems").textContent = t("items")(n);
    const { sum, unpriced } = totals();
    $("estRow").hidden = !SHOW_ESTIMATED_TOTAL;
    $("estTotal").textContent = rs(sum);
    $("estNote").textContent = unpriced ? " " + t("cart.estNote").replace("{n}", unpriced) : "";
    $("cartList").innerHTML = keys.map((k) => {
      const { p, o, oi } = parseKey(k);
      const img = productImg(p, oi);
      const line = o.price == null ? esc(t("ask")) : `${rs(o.price)} × ${fmt(cart[k])} = <b>${rs(o.price * cart[k])}</b>`;
      return `<li>
        <span class="mini">${img ? `<img src="${esc(img)}" alt="" />` : p.emoji || "🛒"}</span>
        <div class="meta"><b>${esc(nm(p))}</b><small>${esc(o.label)} · ${fmt(cart[k])} ${esc(unitName(o.unit))}</small><small class="lp">${line}</small></div>
        <div class="stepper sm"><button data-sub="${k}" aria-label="−">−</button><span>${fmt(cart[k])}</span><button data-add="${k}" aria-label="+">+</button></div>
        <button class="remove" data-remove="${k}" aria-label="Remove">✕</button>
      </li>`;
    }).join("");
  }

  /* ---------- open / close ---------- */
  function openDrawer() {
    $("drawer").classList.add("open");
    $("drawer").setAttribute("aria-hidden", "false");
    $("overlay").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    $("drawer").classList.remove("open");
    $("drawer").setAttribute("aria-hidden", "true");
    $("overlay").hidden = true;
    document.body.style.overflow = "";
  }

  let toastTimer;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    const s = e.target.closest("[data-sub]");
    const r = e.target.closest("[data-remove]");
    const op = e.target.closest("[data-opt]");
    const sec = e.target.closest("[data-sec]");
    const clr = e.target.closest("[data-clear]");
    const l = e.target.closest("[data-lang]");
    if (a) {
      const k = a.dataset.add;
      const wasNew = !cart[k];
      add(k);
      if (wasNew) { const { p, o } = parseKey(k); toast(`${nm(p)} (${o.label}) ${t("added")}`); }
    }
    if (s) sub(s.dataset.sub);
    if (r) setQty(r.dataset.remove, 0);
    if (op) { chosen[op.dataset.opt] = +op.dataset.i; renderGrid(); }
    if (sec) {
      const id = sec.dataset.sec;
      if (openSecs.has(id)) openSecs.delete(id); else openSecs.add(id);
      renderSections(); renderGrid();
      if (openSecs.has(id) && sec.classList.contains("sec")) {
        const el = document.getElementById("sec-" + id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    if (clr) { openSecs.clear(); renderSections(); renderGrid(); }
    if (l) {
      lang = l.dataset.lang;
      try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
      applyLang();
    }
  });

  $("search").addEventListener("input", (e) => { query = e.target.value; renderGrid(); });
  $("basketBtn").addEventListener("click", openDrawer);
  $("basketBtn2").addEventListener("click", openDrawer);
  $("closeDrawer").addEventListener("click", closeDrawer);
  $("overlay").addEventListener("click", closeDrawer);
  $("startShopping").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  /* ---------- send order on WhatsApp ----------
     Item names go in English plus the customer's chosen language. */
  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const keys = Object.keys(cart);
    if (!keys.length) return;
    const name = $("custName").value.trim();
    const boat = $("custBoat").value.trim();
    const addr = $("custAddr").value.trim();
    const note = $("custNote").value.trim();

    const itemLine = (k, i) => {
      const { p, o } = parseKey(k);
      const label = lang === "en" ? p.name.en : `${p.name.en} / ${nm(p)}`;
      const qty = `${fmt(cart[k])} ${unitName(o.unit, "en")}`;
      const price = o.price == null ? "price?" : `Rs ${o.price} x ${fmt(cart[k])} = Rs ${Math.round(o.price * cart[k] * 100) / 100}`;
      return `${i + 1}. ${label} (${o.label}) — ${qty} — ${price}`;
    };
    const { sum, unpriced } = totals();

    const lines = [
      "*New Order - Hemani Tradelinks*",
      "",
      `*Name:* ${name}`,
      boat ? `*Boat:* ${boat}` : null,
      addr ? `*Address:* ${addr}` : null,
      "",
      "*Items:*",
      ...keys.map(itemLine),
      "",
      `*Total items:* ${keys.length}`,
      SHOW_ESTIMATED_TOTAL ? `*Estimated total:* Rs ${Math.round(sum)}${unpriced ? ` + ${unpriced} item(s) to be priced` : ""}` : null,
      note ? `*Note:* ${note}` : null,
      "",
      "Please confirm the final price and delivery time.",
    ].filter((x) => x !== null);

    if (!WHATSAPP_NUMBER) { toast("WhatsApp number not set (products.js)"); return; }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  applyLang();
})();
