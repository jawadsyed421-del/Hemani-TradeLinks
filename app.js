(async () => {
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = "hemani-basket-v2";
  const LANG_KEY = "hemani-lang";

  /* ---------- load the catalog (edited from /admin) ---------- */
  let PRODUCTS = [], SECTIONS = [];
  try {
    const res = await fetch("/api/catalog", { cache: "no-store" });
    const data = await res.json();
    PRODUCTS = data.products || [];
    SECTIONS = data.sections || [];
  } catch (e) {
    document.body.insertAdjacentHTML("afterbegin", '<p class="empty load-err">Could not load the product list. Please refresh the page.</p>');
  }
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const secById = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

  /* ---------- page text in 3 languages ---------- */
  const T = {
    en: {
      "nav.home": "Home", "nav.about": "About", "nav.menu": "Menu", "nav.shop": "Shop", "nav.contact": "Contact", "nav.basket": "My Basket",
      "hero.pill": "Kirana Delivery Service",
      "hero.title": "Chalti<br />Firti {fresh}", "hero.fresh": "Dukan",
      "hero.lead": "Your neighbourhood kirana, now on wheels. Hemani Tradelinks brings rations, masala, stove parts, tools and daily essentials straight to you — fresh, honest and on time.",
      "hero.cta": "Shop Now",
      "how.1": "Add items to your basket", "how.2": "Choose size and quantity", "how.3": "Send your order on WhatsApp",
      "card.fresh": "100% Fresh", "card.fresh2": "Quality checked daily", "card.fast": "Fast Delivery", "card.fast2": "Dukan at your doorstep",
      "shop.pill": "Our Dukan", "shop.title": "Choose your items", "shop.sub": "Pick a size, add to your basket and send it on WhatsApp. We confirm the final price and delivery.",
      "shop.search": "Search onion, dal, tel…", "shop.empty": "No items match your search.",
      "shop.sections": "Shop by section", "shop.hint": "Tap a section to open it. Tap more than one to see them together.",
      "shop.showing": "Showing", "shop.clear": "Show all", "shop.items": "items",
      "home.title": "Shop by section", "home.sub": "Pick a section to see its products, sizes and prices.",
      "nav.all": "All sections", "shop.allTitle": "All sections", "shop.allSub": "Choose a section, or search for any item.",
      "shop.results": "Search results for", "shop.secSub": "Pick a size, add to your basket and send it on WhatsApp.",
      "shop.notFound": "This section doesn't exist.", "shop.back": "See all sections", "shop.other": "Other sections",
      "foot.tag": "Chalti Firti Dukan — your kirana store on wheels.", "foot.orders": "Orders & enquiries:",
      "cart.title": "Your Basket", "cart.empty": "Your basket is empty.", "cart.start": "Start shopping →", "cart.total": "Total items",
      "cart.est": "Estimated total", "cart.estNote": "+ {n} item(s) priced on WhatsApp",
      "form.name": "Your name", "form.namePh": "Your full name",
      "form.boat": "Boat name", "form.boatPh": "If ordering for a boat",
      "form.addr": "Delivery address / location", "form.addrPh": "House / jetty / area, landmark",
      "form.note": "Note", "form.notePh": "e.g. deliver after 5 pm", "form.opt": "(optional)",
      "form.send": "Send Order on WhatsApp",
      "form.fine": "Your order goes to <b>both</b> our WhatsApp numbers ({nums}). We confirm the final price and delivery.",
      "wa.step1": "Step 1 done — order opened for {n1}.", "wa.step2": "Now also send it to our second number so we don't miss it:",
      "wa.send2": "Also send to {n2}", "wa.again": "Open the first number again", "wa.done": "Sent to both numbers. Thank you!",
      "wa.new": "Start a new order", "wa.btn1": "Send Order on WhatsApp", "wa.steps": "Your order goes to both numbers in 2 quick taps.",
      "add": "Add", "added": "added to basket", "ask": "Price on WhatsApp", "per": "per", "size": "Choose size / type",
      "items": (n) => `${n} item${n === 1 ? "" : "s"}`,
    },
    hi: {
      "nav.home": "होम", "nav.about": "हमारे बारे में", "nav.menu": "मेनू", "nav.shop": "दुकान", "nav.contact": "संपर्क", "nav.basket": "मेरी टोकरी",
      "hero.pill": "किराना होम डिलीवरी",
      "hero.title": "चलती<br />फिरती {fresh}", "hero.fresh": "दुकान",
      "hero.lead": "आपकी अपनी किराना दुकान, अब पहियों पर। हेमानी ट्रेडलिंक्स राशन, मसाले, स्टोव का सामान, औज़ार और रोज़ की ज़रूरत की चीज़ें सीधे आप तक पहुँचाता है।",
      "hero.cta": "सामान चुनें",
      "how.1": "सामान टोकरी में डालें", "how.2": "साइज़ और मात्रा चुनें", "how.3": "WhatsApp पर ऑर्डर भेजें",
      "card.fresh": "100% ताज़ा", "card.fresh2": "रोज़ जाँच के साथ", "card.fast": "जल्दी डिलीवरी", "card.fast2": "दुकान आपके दरवाज़े पर",
      "shop.pill": "हमारी दुकान", "shop.title": "अपना सामान चुनें", "shop.sub": "साइज़ चुनें, टोकरी में डालें और WhatsApp पर भेजें। हम आख़िरी दाम और डिलीवरी बताएँगे।",
      "shop.search": "प्याज़, दाल, तेल खोजें…", "shop.empty": "कोई सामान नहीं मिला।",
      "shop.sections": "विभाग के अनुसार ख़रीदें", "shop.hint": "किसी विभाग पर टैप करें। एक से ज़्यादा चुन सकते हैं।",
      "shop.showing": "दिखा रहे हैं", "shop.clear": "सब दिखाएँ", "shop.items": "सामान",
      "home.title": "विभाग चुनें", "home.sub": "किसी विभाग को खोलकर उसका सामान, साइज़ और दाम देखें।",
      "nav.all": "सभी विभाग", "shop.allTitle": "सभी विभाग", "shop.allSub": "कोई विभाग चुनें या कोई भी सामान खोजें।",
      "shop.results": "खोज के नतीजे:", "shop.secSub": "साइज़ चुनें, टोकरी में डालें और WhatsApp पर भेजें।",
      "shop.notFound": "यह विभाग नहीं मिला।", "shop.back": "सभी विभाग देखें", "shop.other": "दूसरे विभाग",
      "foot.tag": "चलती फिरती दुकान — पहियों पर आपकी किराना दुकान।", "foot.orders": "ऑर्डर और पूछताछ:",
      "cart.title": "आपकी टोकरी", "cart.empty": "आपकी टोकरी खाली है।", "cart.start": "सामान चुनें →", "cart.total": "कुल सामान",
      "cart.est": "अंदाज़न कुल", "cart.estNote": "+ {n} सामान का दाम WhatsApp पर",
      "form.name": "आपका नाम", "form.namePh": "पूरा नाम",
      "form.boat": "बोट का नाम", "form.boatPh": "अगर बोट के लिए ऑर्डर है",
      "form.addr": "डिलीवरी का पता / जगह", "form.addrPh": "घर / जेट्टी / इलाका, निशानी",
      "form.note": "नोट", "form.notePh": "जैसे: शाम 5 बजे के बाद", "form.opt": "(वैकल्पिक)",
      "form.send": "WhatsApp पर ऑर्डर भेजें",
      "form.fine": "आपका ऑर्डर हमारे <b>दोनों</b> WhatsApp नंबरों ({nums}) पर जाएगा। आख़िरी दाम और डिलीवरी हम बताएँगे।",
      "wa.step1": "पहला कदम पूरा — {n1} के लिए ऑर्डर खुल गया।", "wa.step2": "अब यही ऑर्डर हमारे दूसरे नंबर पर भी भेजें ताकि कोई ऑर्डर छूटे नहीं:",
      "wa.send2": "{n2} पर भी भेजें", "wa.again": "पहला नंबर फिर से खोलें", "wa.done": "दोनों नंबरों पर भेज दिया। धन्यवाद!",
      "wa.new": "नया ऑर्डर शुरू करें", "wa.btn1": "WhatsApp पर ऑर्डर भेजें", "wa.steps": "आपका ऑर्डर 2 टैप में दोनों नंबरों पर जाएगा।",
      "add": "डालें", "added": "टोकरी में डाला", "ask": "दाम WhatsApp पर", "per": "प्रति", "size": "साइज़ / प्रकार चुनें",
      "items": (n) => `${n} सामान`,
    },
    gu: {
      "nav.home": "હોમ", "nav.about": "અમારા વિશે", "nav.menu": "મેનુ", "nav.shop": "દુકાન", "nav.contact": "સંપર્ક", "nav.basket": "મારી ટોપલી",
      "hero.pill": "કરિયાણા હોમ ડિલિવરી",
      "hero.title": "ચાલતી<br />ફરતી {fresh}", "hero.fresh": "દુકાન",
      "hero.lead": "તમારી પોતાની કરિયાણાની દુકાન, હવે પૈડાં પર. હેમાની ટ્રેડલિંક્સ રાશન, મસાલા, સ્ટવનો સામાન, ઓજારો અને રોજિંદી જરૂરિયાતની વસ્તુઓ સીધી તમારા સુધી પહોંચાડે છે.",
      "hero.cta": "સામાન પસંદ કરો",
      "how.1": "સામાન ટોપલીમાં ઉમેરો", "how.2": "સાઇઝ અને જથ્થો પસંદ કરો", "how.3": "WhatsApp પર ઓર્ડર મોકલો",
      "card.fresh": "100% તાજું", "card.fresh2": "રોજ તપાસેલું", "card.fast": "ઝડપી ડિલિવરી", "card.fast2": "દુકાન તમારા બારણે",
      "shop.pill": "અમારી દુકાન", "shop.title": "તમારો સામાન પસંદ કરો", "shop.sub": "સાઇઝ પસંદ કરો, ટોપલીમાં ઉમેરો અને WhatsApp પર મોકલો. અમે છેલ્લો ભાવ અને ડિલિવરી જણાવીશું.",
      "shop.search": "કાંદા, દાળ, તેલ શોધો…", "shop.empty": "કોઈ સામાન મળ્યો નહીં.",
      "shop.sections": "વિભાગ પ્રમાણે ખરીદો", "shop.hint": "વિભાગ પર ટેપ કરો. એકથી વધુ પસંદ કરી શકો છો.",
      "shop.showing": "બતાવીએ છીએ", "shop.clear": "બધું બતાવો", "shop.items": "વસ્તુ",
      "home.title": "વિભાગ પસંદ કરો", "home.sub": "વિભાગ ખોલીને તેનો સામાન, સાઇઝ અને ભાવ જુઓ.",
      "nav.all": "બધા વિભાગ", "shop.allTitle": "બધા વિભાગ", "shop.allSub": "કોઈ વિભાગ પસંદ કરો અથવા કોઈ પણ વસ્તુ શોધો.",
      "shop.results": "શોધનાં પરિણામ:", "shop.secSub": "સાઇઝ પસંદ કરો, ટોપલીમાં ઉમેરો અને WhatsApp પર મોકલો.",
      "shop.notFound": "આ વિભાગ મળ્યો નહીં.", "shop.back": "બધા વિભાગ જુઓ", "shop.other": "બીજા વિભાગ",
      "foot.tag": "ચાલતી ફરતી દુકાન — પૈડાં પર તમારી કરિયાણાની દુકાન.", "foot.orders": "ઓર્ડર અને પૂછપરછ:",
      "cart.title": "તમારી ટોપલી", "cart.empty": "તમારી ટોપલી ખાલી છે.", "cart.start": "સામાન પસંદ કરો →", "cart.total": "કુલ સામાન",
      "cart.est": "અંદાજિત કુલ", "cart.estNote": "+ {n} વસ્તુનો ભાવ WhatsApp પર",
      "form.name": "તમારું નામ", "form.namePh": "પૂરું નામ",
      "form.boat": "બોટનું નામ", "form.boatPh": "જો બોટ માટે ઓર્ડર હોય",
      "form.addr": "ડિલિવરીનું સરનામું / જગ્યા", "form.addrPh": "ઘર / જેટી / વિસ્તાર, નિશાની",
      "form.note": "નોંધ", "form.notePh": "દા.ત. સાંજે 5 પછી", "form.opt": "(વૈકલ્પિક)",
      "form.send": "WhatsApp પર ઓર્ડર મોકલો",
      "form.fine": "તમારો ઓર્ડર અમારા <b>બંને</b> WhatsApp નંબર ({nums}) પર જશે. છેલ્લો ભાવ અને ડિલિવરી અમે જણાવીશું.",
      "wa.step1": "પહેલું પગલું પૂરું — {n1} માટે ઓર્ડર ખૂલી ગયો.", "wa.step2": "હવે આ જ ઓર્ડર અમારા બીજા નંબર પર પણ મોકલો જેથી ઓર્ડર ચૂકી ન જવાય:",
      "wa.send2": "{n2} પર પણ મોકલો", "wa.again": "પહેલો નંબર ફરી ખોલો", "wa.done": "બંને નંબર પર મોકલી દીધું. આભાર!",
      "wa.new": "નવો ઓર્ડર શરૂ કરો", "wa.btn1": "WhatsApp પર ઓર્ડર મોકલો", "wa.steps": "તમારો ઓર્ડર 2 ટેપમાં બંને નંબર પર જશે.",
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
  const NUMS = (typeof WHATSAPP_NUMBERS !== "undefined" && WHATSAPP_NUMBERS.length ? WHATSAPP_NUMBERS : [WHATSAPP_NUMBER]).filter(Boolean);
  const pretty = (n) => { const d = String(n).replace(/\D/g, ""); const l = d.slice(-10); return `+${d.slice(0, d.length - 10)} ${l.slice(0, 5)} ${l.slice(5)}`; };
  const fill = (str) => str.replace("{nums}", NUMS.map(pretty).join(" & ")).replace("{n1}", pretty(NUMS[0] || "")).replace("{n2}", pretty(NUMS[1] || ""));
  const parseKey = (k) => { const [id, oi] = k.split(":"); return { p: byId[id], o: byId[id] && byId[id].options[+oi], oi: +oi }; };
  const src = (v) => (!v || /^https?:\/\//.test(v) || v.startsWith("/") ? v : "/" + v);
  const productImg = (p, oi) => (p.options[oi] && p.options[oi].img) || (p.options.find((o) => o.img) || {}).img || "";
  const priceText = (o) => (o.price == null ? `<span class="ask">${esc(t("ask"))}</span>` : `<b>${rs(o.price)}</b> <span>/ ${esc(unitName(o.unit))}</span>`);

  /* ---------- state ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { cart = {}; }
  for (const k of Object.keys(cart)) if (!parseKey(k).o) delete cart[k];
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {} };
  const chosen = {}; // product id -> chosen option index

  /* ---------- which page is this? /  ·  /shop  ·  /shop/<section> ---------- */
  const route = location.pathname.replace(/\/+$/, "").match(/^\/shop(?:\/([^/]+))?$/);
  const IS_SHOP = !!route;
  const CAT = route && route[1] ? decodeURIComponent(route[1]) : null;
  let query = new URLSearchParams(location.search).get("q") || "";
  const countIn = (id) => PRODUCTS.filter((p) => p.cat === id).length;
  const secLink = (id) => `/shop/${encodeURIComponent(id)}`;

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
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = fill(t(el.dataset.i18n)); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $("heroTitle").innerHTML = t("hero.title").replace("{fresh}", `<span class="fresh">${t("hero.fresh")}${UNDERLINE}</span>`);
    document.querySelectorAll("#langSwitch [data-lang]").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
    renderDropdown(); renderHome(); renderShop(); renderCart(); renderSteps();
  }

  /* ---------- Shop dropdown in the menu ---------- */
  function renderDropdown() {
    $("shopMenu").innerHTML = `
      <a href="/shop" class="dd-all${IS_SHOP && !CAT ? " on" : ""}">${esc(t("nav.all"))} <span>→</span></a>
      ${SECTIONS.map((s) => `
        <a href="${secLink(s.id)}" class="dd-item${s.id === CAT ? " on" : ""}">
          <img src="${esc(src(s.img))}" alt="" loading="lazy" />
          <span class="dd-name">${esc(nm(s))}</span>
          <span class="dd-count">${countIn(s.id)}</span>
        </a>`).join("")}`;
    document.querySelector(".nav-home").classList.toggle("active", !IS_SHOP);
    $("shopBtn").classList.toggle("active", IS_SHOP);
  }
  function setDropdown(open) {
    $("shopMenu").hidden = !open;
    $("shopBtn").setAttribute("aria-expanded", String(open));
    $("shopDD").classList.toggle("open", open);
  }

  /* ---------- section tiles (links to each section's page) ---------- */
  const tiles = () => SECTIONS.map((s) => `
    <a class="cat" href="${secLink(s.id)}">
      <span class="cat-img"><img src="${esc(src(s.img))}" alt="" loading="lazy" /></span>
      <span class="cat-name">${esc(nm(s))}</span>
      <span class="cat-count">${countIn(s.id)} ${esc(t("shop.items"))} →</span>
    </a>`).join("");

  function renderHome() {
    if (IS_SHOP) return;
    $("catGrid").innerHTML = tiles();
  }

  /* ---------- shop pages ---------- */
  function renderShop() {
    if (!IS_SHOP) return;
    const sec = CAT && secById[CAT];
    const crumbs = [`<a href="/">${esc(t("nav.home"))}</a>`, CAT ? `<a href="/shop">${esc(t("nav.shop"))}</a>` : `<span>${esc(t("nav.shop"))}</span>`];
    if (sec) crumbs.push(`<span>${esc(nm(sec))}</span>`);
    $("crumbs").innerHTML = crumbs.join('<i aria-hidden="true">/</i>');

    if (CAT && !sec) {
      $("catHead").innerHTML = `<h2>${esc(t("shop.notFound"))}</h2>`;
      $("search").hidden = true; $("catChips").innerHTML = "";
      $("grid").innerHTML = `<div class="cat-grid">${tiles()}</div>`;
      $("emptyMsg").hidden = true;
      document.title = "Hemani Tradelinks — Shop";
      return;
    }
    $("catHead").innerHTML = sec
      ? `<img class="cat-hero" src="${esc(src(sec.img))}" alt="" />
         <div><h2>${esc(nm(sec))}</h2><p class="sub">${countIn(sec.id)} ${esc(t("shop.items"))} · ${esc(t("shop.secSub"))}</p></div>`
      : `<div><span class="pill">${esc(t("shop.pill"))}</span><h2>${esc(t("shop.allTitle"))}</h2><p class="sub">${esc(t("shop.allSub"))}</p></div>`;
    document.title = `${sec ? nm(sec) + " — " : "Shop — "}Hemani Tradelinks`;

    // quick switch between sections
    $("catChips").innerHTML = sec
      ? `<span class="chips-label">${esc(t("shop.other"))}:</span>` + SECTIONS.map((s) =>
          `<a href="${secLink(s.id)}" class="chip${s.id === CAT ? " on" : ""}"${s.id === CAT ? ' aria-current="page"' : ""}>${esc(nm(s))}</a>`).join("")
      : "";
    if ($("search").value !== query) $("search").value = query;
    renderGrid();
  }

  /* ---------- product grid, grouped section-wise ---------- */
  function card(p) {
    const oi = chosen[p.id] || 0;
    const o = p.options[oi];
    const k = keyOf(p.id, oi);
    const qty = cart[k] || 0;
    const img = productImg(p, oi);
    const pic = img ? `<img src="${esc(src(img))}" alt="${esc(nm(p))}" loading="lazy" />` : `<span class="emoji" aria-hidden="true">${p.emoji || "🛒"}</span>`;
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
    if (!IS_SHOP || (CAT && !secById[CAT])) return;
    const q = query.trim().toLowerCase();
    const match = (p) => !q || Object.values(p.name).some((n) => n.toLowerCase().includes(q)) || p.options.some((o) => o.label.toLowerCase().includes(q));
    const empty = $("emptyMsg");
    if (CAT) {
      const list = PRODUCTS.filter((p) => p.cat === CAT && match(p));
      $("grid").innerHTML = `<div class="grid">${list.map(card).join("")}</div>`;
      empty.textContent = t("shop.empty"); empty.hidden = list.length > 0;
      return;
    }
    if (!q) { // /shop with no search: show every section as a tile
      $("grid").innerHTML = `<div class="cat-grid">${tiles()}</div>`;
      empty.hidden = true;
      return;
    }
    let total = 0;
    $("grid").innerHTML = `<h3 class="results-title">${esc(t("shop.results"))} “${esc(query.trim())}”</h3>` + SECTIONS.map((s) => {
      const list = PRODUCTS.filter((p) => p.cat === s.id && match(p));
      total += list.length;
      if (!list.length) return "";
      return `<section class="group">
        <h3 class="group-title"><a href="${secLink(s.id)}"><img src="${esc(src(s.img))}" alt="" />${esc(nm(s))}</a><span>${list.length}</span></h3>
        <div class="grid">${list.map(card).join("")}</div>
      </section>`;
    }).join("");
    empty.textContent = t("shop.empty"); empty.hidden = total > 0;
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
    $("orderForm").hidden = n === 0 || !!sending;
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
        <span class="mini">${img ? `<img src="${esc(src(img))}" alt="" />` : p.emoji || "🛒"}</span>
        <div class="meta"><b>${esc(nm(p))}</b><small>${esc(o.label)} · ${fmt(cart[k])} ${esc(unitName(o.unit))}</small><small class="lp">${line}</small></div>
        <div class="stepper sm"><button data-sub="${k}" aria-label="−">−</button><span>${fmt(cart[k])}</span><button data-add="${k}" aria-label="+">+</button></div>
        <button class="remove" data-remove="${k}" aria-label="Remove">✕</button>
      </li>`;
    }).join("");
  }

  /* ---------- two-step WhatsApp send (one link can only open one number) ---------- */
  let sending = null; // { urls: [...], done: bool } while the customer is sending to both numbers
  function renderSteps() {
    const on = !!sending;
    $("sendSteps").hidden = !on;
    if (!on) return;
    $("orderForm").hidden = true;
    $("step1Msg").textContent = fill(t("wa.step1"));
    const two = sending.urls.length > 1;
    $("step2Box").hidden = !two || sending.done;
    $("doneBox").hidden = two && !sending.done;
    if (two) {
      $("step2Msg").textContent = t("wa.step2");
      $("send2").href = sending.urls[1];
      $("send2Label").textContent = fill(t("wa.send2"));
    }
    $("sendAgain").href = sending.urls[0];
    $("sendAgain").textContent = t("wa.again");
    $("doneMsg").textContent = t("wa.done");
    $("newOrder").textContent = t("wa.new");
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
    const ddBtn = e.target.closest("#shopBtn");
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
    if (ddBtn) setDropdown($("shopMenu").hidden);
    else if (!e.target.closest("#shopMenu")) setDropdown(false);
    if (l) {
      lang = l.dataset.lang;
      try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
      applyLang();
    }
  });

  $("search").addEventListener("input", (e) => {
    query = e.target.value;
    const u = new URL(location.href);
    if (query.trim()) u.searchParams.set("q", query.trim()); else u.searchParams.delete("q");
    history.replaceState(null, "", u);
    renderGrid();
  });
  $("basketBtn").addEventListener("click", openDrawer);
  $("basketBtn2").addEventListener("click", openDrawer);
  $("closeDrawer").addEventListener("click", closeDrawer);
  $("overlay").addEventListener("click", closeDrawer);
  $("startShopping").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); setDropdown(false); } });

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

    if (!NUMS.length) { toast("WhatsApp number not set (products.js)"); return; }
    const text = encodeURIComponent(lines.join("\n"));
    const urls = NUMS.map((n) => `https://wa.me/${String(n).replace(/\D/g, "")}?text=${text}`);
    sending = { urls, done: false };
    renderSteps();
    window.open(urls[0], "_blank", "noopener");
  });
  $("send2").addEventListener("click", () => { if (sending) { sending.done = true; setTimeout(renderSteps, 300); } });
  $("newOrder").addEventListener("click", () => {
    sending = null; cart = {}; save();
    renderSteps(); renderCart(); renderGrid(); closeDrawer();
  });

  applyLang();
})();
