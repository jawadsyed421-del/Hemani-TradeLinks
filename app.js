(() => {
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = "hemani-basket";
  const LANG_KEY = "hemani-lang";
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

  /* ---------- page text in 3 languages ---------- */
  const T = {
    en: {
      "nav.home": "Home", "nav.about": "About", "nav.menu": "Menu", "nav.shop": "Shop", "nav.contact": "Contact", "nav.basket": "My Basket",
      "hero.pill": "Kirana Delivery Service",
      "hero.title": "Make healthy<br />life with {fresh}<br />grocery", "hero.fresh": "fresh",
      "hero.lead": "Your neighbourhood kirana, now on wheels. Hemani Tradelinks brings rations, masala, stove parts and daily essentials straight to you — fresh, honest and on time.",
      "hero.cta": "Shop Now",
      "how.1": "Add items to your basket", "how.2": "Choose how much you want", "how.3": "Send your order on WhatsApp",
      "card.fresh": "100% Fresh", "card.fresh2": "Quality checked daily", "card.fast": "Fast Delivery", "card.fast2": "Dukan at your doorstep",
      "shop.pill": "Our Dukan", "shop.title": "Choose your items", "shop.sub": "Add what you need to your basket. Sajju Bhai will confirm prices and delivery on WhatsApp.",
      "shop.search": "Search onion, dal, tel…", "shop.empty": "No items match your search.",
      "foot.tag": "Chalti Firti Dukan — your kirana store on wheels.", "foot.orders": "Orders & enquiries:",
      "cart.title": "Your Basket", "cart.empty": "Your basket is empty.", "cart.start": "Start shopping →", "cart.total": "Total items",
      "form.name": "Your name", "form.namePh": "Your full name",
      "form.boat": "Boat name", "form.boatPh": "If ordering for a boat",
      "form.addr": "Delivery address / location", "form.addrPh": "House / jetty / area, landmark",
      "form.note": "Note", "form.notePh": "e.g. deliver after 5 pm", "form.opt": "(optional)",
      "form.send": "Send Order on WhatsApp",
      "form.fine": "Your order goes to <b>Sajju Bhai</b> on WhatsApp (+91 70216 20198). Prices are shared after you send the order.",
      "add": "Add", "added": "added to basket", "items": (n) => `${n} item${n === 1 ? "" : "s"}`,
    },
    hi: {
      "nav.home": "होम", "nav.about": "हमारे बारे में", "nav.menu": "मेनू", "nav.shop": "दुकान", "nav.contact": "संपर्क", "nav.basket": "मेरी टोकरी",
      "hero.pill": "किराना होम डिलीवरी",
      "hero.title": "{fresh} राशन,<br />सेहतमंद<br />ज़िंदगी", "hero.fresh": "ताज़ा",
      "hero.lead": "आपकी अपनी किराना दुकान, अब पहियों पर। हेमानी ट्रेडलिंक्स राशन, मसाले, स्टोव का सामान और रोज़ की ज़रूरत की चीज़ें सीधे आप तक पहुँचाता है।",
      "hero.cta": "सामान चुनें",
      "how.1": "सामान टोकरी में डालें", "how.2": "कितना चाहिए, चुनें", "how.3": "WhatsApp पर ऑर्डर भेजें",
      "card.fresh": "100% ताज़ा", "card.fresh2": "रोज़ जाँच के साथ", "card.fast": "जल्दी डिलीवरी", "card.fast2": "दुकान आपके दरवाज़े पर",
      "shop.pill": "हमारी दुकान", "shop.title": "अपना सामान चुनें", "shop.sub": "ज़रूरत का सामान टोकरी में डालें। सज्जू भाई WhatsApp पर दाम और डिलीवरी बताएँगे।",
      "shop.search": "प्याज़, दाल, तेल खोजें…", "shop.empty": "कोई सामान नहीं मिला।",
      "foot.tag": "चलती फिरती दुकान — पहियों पर आपकी किराना दुकान।", "foot.orders": "ऑर्डर और पूछताछ:",
      "cart.title": "आपकी टोकरी", "cart.empty": "आपकी टोकरी खाली है।", "cart.start": "सामान चुनें →", "cart.total": "कुल सामान",
      "form.name": "आपका नाम", "form.namePh": "पूरा नाम",
      "form.boat": "बोट का नाम", "form.boatPh": "अगर बोट के लिए ऑर्डर है",
      "form.addr": "डिलीवरी का पता / जगह", "form.addrPh": "घर / जेट्टी / इलाका, निशानी",
      "form.note": "नोट", "form.notePh": "जैसे: शाम 5 बजे के बाद", "form.opt": "(वैकल्पिक)",
      "form.send": "WhatsApp पर ऑर्डर भेजें",
      "form.fine": "आपका ऑर्डर <b>सज्जू भाई</b> के WhatsApp (+91 70216 20198) पर जाएगा। दाम ऑर्डर भेजने के बाद बताए जाएँगे।",
      "add": "डालें", "added": "टोकरी में डाला", "items": (n) => `${n} सामान`,
    },
    gu: {
      "nav.home": "હોમ", "nav.about": "અમારા વિશે", "nav.menu": "મેનુ", "nav.shop": "દુકાન", "nav.contact": "સંપર્ક", "nav.basket": "મારી ટોપલી",
      "hero.pill": "કરિયાણા હોમ ડિલિવરી",
      "hero.title": "{fresh} કરિયાણું,<br />તંદુરસ્ત<br />જીવન", "hero.fresh": "તાજું",
      "hero.lead": "તમારી પોતાની કરિયાણાની દુકાન, હવે પૈડાં પર. હેમાની ટ્રેડલિંક્સ રાશન, મસાલા, સ્ટવનો સામાન અને રોજિંદી જરૂરિયાતની વસ્તુઓ સીધી તમારા સુધી પહોંચાડે છે.",
      "hero.cta": "સામાન પસંદ કરો",
      "how.1": "સામાન ટોપલીમાં ઉમેરો", "how.2": "કેટલું જોઈએ તે પસંદ કરો", "how.3": "WhatsApp પર ઓર્ડર મોકલો",
      "card.fresh": "100% તાજું", "card.fresh2": "રોજ તપાસેલું", "card.fast": "ઝડપી ડિલિવરી", "card.fast2": "દુકાન તમારા બારણે",
      "shop.pill": "અમારી દુકાન", "shop.title": "તમારો સામાન પસંદ કરો", "shop.sub": "જરૂરી સામાન ટોપલીમાં ઉમેરો. સજ્જુ ભાઈ WhatsApp પર ભાવ અને ડિલિવરી જણાવશે.",
      "shop.search": "કાંદા, દાળ, તેલ શોધો…", "shop.empty": "કોઈ સામાન મળ્યો નહીં.",
      "foot.tag": "ચાલતી ફરતી દુકાન — પૈડાં પર તમારી કરિયાણાની દુકાન.", "foot.orders": "ઓર્ડર અને પૂછપરછ:",
      "cart.title": "તમારી ટોપલી", "cart.empty": "તમારી ટોપલી ખાલી છે.", "cart.start": "સામાન પસંદ કરો →", "cart.total": "કુલ સામાન",
      "form.name": "તમારું નામ", "form.namePh": "પૂરું નામ",
      "form.boat": "બોટનું નામ", "form.boatPh": "જો બોટ માટે ઓર્ડર હોય",
      "form.addr": "ડિલિવરીનું સરનામું / જગ્યા", "form.addrPh": "ઘર / જેટી / વિસ્તાર, નિશાની",
      "form.note": "નોંધ", "form.notePh": "દા.ત. સાંજે 5 પછી", "form.opt": "(વૈકલ્પિક)",
      "form.send": "WhatsApp પર ઓર્ડર મોકલો",
      "form.fine": "તમારો ઓર્ડર <b>સજ્જુ ભાઈ</b> ના WhatsApp (+91 70216 20198) પર જશે. ભાવ ઓર્ડર મોકલ્યા પછી જણાવાશે.",
      "add": "ઉમેરો", "added": "ટોપલીમાં ઉમેર્યું", "items": (n) => `${n} વસ્તુ`,
    },
  };

  let lang = "en";
  try { lang = localStorage.getItem(LANG_KEY) || "en"; } catch (e) {}
  if (!T[lang]) lang = "en";
  const t = (k) => T[lang][k] ?? T.en[k];

  const UNDERLINE = '<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16C60 4 150 2 216 12" fill="none" stroke="#141414" stroke-width="5" stroke-linecap="round"/></svg>';

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $("heroTitle").innerHTML = t("hero.title").replace("{fresh}", `<span class="fresh">${t("hero.fresh")}${UNDERLINE}</span>`);
    document.querySelectorAll("#langSwitch [data-lang]").forEach((b) => {
      b.classList.toggle("on", b.dataset.lang === lang);
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
    renderChips();
    renderAll();
  }

  /* ---------- basket state (kept in this browser) ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { cart = {}; }
  for (const id of Object.keys(cart)) if (!byId[id]) delete cart[id];
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {} };

  const fmt = (n) => String(Math.round(n * 100) / 100);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const unitName = (p, l = lang) => (UNITS[p.unit] || {})[l] || p.unit;
  const qtyText = (p, q, l = lang) => `${fmt(q)} ${unitName(p, l)}`;
  const otherNames = (p) => ["en", "hi", "gu"].filter((l) => l !== lang).map((l) => p.name[l]).join(" · ");

  function setQty(id, qty) {
    qty = Math.round(qty * 100) / 100;
    if (qty <= 0) delete cart[id]; else cart[id] = qty;
    save();
    renderAll();
  }
  const add = (id) => setQty(id, cart[id] ? cart[id] + (byId[id].step || 1) : 1);
  const sub = (id) => setQty(id, (cart[id] || 0) - (byId[id].step || 1));

  /* ---------- shop grid ---------- */
  let activeCat = "all";
  let query = "";

  function renderChips() {
    $("chips").innerHTML = CATEGORIES.map((c) =>
      `<button class="chip${c.id === activeCat ? " on" : ""}" data-cat="${c.id}" role="tab" aria-selected="${c.id === activeCat}">${esc(c[lang])}</button>`
    ).join("");
  }

  function stepper(p, qty, cls = "") {
    return `<div class="stepper ${cls}">
      <button data-sub="${p.id}" aria-label="−">−</button>
      <span>${esc(qtyText(p, qty))}</span>
      <button data-add="${p.id}" aria-label="+">+</button>
    </div>`;
  }

  function renderGrid() {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) =>
      (activeCat === "all" || p.cat === activeCat) &&
      (!q || Object.values(p.name).some((n) => n.toLowerCase().includes(q)))
    );
    $("emptyMsg").hidden = list.length > 0;
    $("grid").innerHTML = list.map((p) => {
      const qty = cart[p.id] || 0;
      const pic = p.img
        ? `<img src="${esc(p.img)}" alt="${esc(p.name[lang])}" loading="lazy" />`
        : `<span class="emoji" aria-hidden="true">${p.emoji || "🛒"}</span>`;
      return `<article class="card${qty ? " in" : ""}">
        <div class="pic">${pic}</div>
        <div class="info">
          <h4>${esc(p.name[lang])}</h4>
          <p class="alt">${esc(otherNames(p))}</p>
          <p class="unit">${esc(unitName(p))}</p>
        </div>
        ${qty ? stepper(p, qty) : `<button class="add" data-add="${p.id}">${esc(t("add"))} <b>+</b></button>`}
      </article>`;
    }).join("");
  }

  /* ---------- basket drawer ---------- */
  function renderCart() {
    const ids = Object.keys(cart);
    const lines = ids.length;
    $("basketCount").hidden = lines === 0;
    $("basketCount").textContent = lines;
    $("cartEmpty").hidden = lines > 0;
    $("orderForm").hidden = lines === 0;
    $("totalItems").textContent = t("items")(lines);
    $("cartList").innerHTML = ids.map((id) => {
      const p = byId[id];
      return `<li>
        <span class="mini">${p.img ? `<img src="${esc(p.img)}" alt="" />` : p.emoji || "🛒"}</span>
        <div class="meta"><b>${esc(p.name[lang])}</b><small>${esc(qtyText(p, cart[id]))}</small></div>
        ${stepper(p, cart[id], "sm")}
        <button class="remove" data-remove="${id}" aria-label="Remove ${esc(p.name[lang])}">✕</button>
      </li>`;
    }).join("");
  }

  function renderAll() { renderGrid(); renderCart(); }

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
    const c = e.target.closest("[data-cat]");
    const l = e.target.closest("[data-lang]");
    if (a) {
      const wasNew = !cart[a.dataset.add];
      add(a.dataset.add);
      if (wasNew) toast(`${byId[a.dataset.add].name[lang]} ${t("added")}`);
    }
    if (s) sub(s.dataset.sub);
    if (r) setQty(r.dataset.remove, 0);
    if (c) { activeCat = c.dataset.cat; renderChips(); renderGrid(); }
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
     Item names go in English plus the customer's chosen language,
     so Sajju Bhai can always read them. */
  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ids = Object.keys(cart);
    if (!ids.length) return;
    const name = $("custName").value.trim();
    const boat = $("custBoat").value.trim();
    const addr = $("custAddr").value.trim();
    const note = $("custNote").value.trim();

    const itemLine = (id, i) => {
      const p = byId[id];
      const label = lang === "en" ? p.name.en : `${p.name.en} / ${p.name[lang]}`;
      return `${i + 1}. ${label} — ${qtyText(p, cart[id], "en")}`;
    };

    const lines = [
      "*New Order - Hemani Tradelinks*",
      "",
      `*Name:* ${name}`,
      boat ? `*Boat:* ${boat}` : null,
      addr ? `*Address:* ${addr}` : null,
      "",
      "*Items:*",
      ...ids.map(itemLine),
      "",
      `*Total items:* ${ids.length}`,
      note ? `*Note:* ${note}` : null,
      "",
      "Please confirm the price and delivery time.",
    ].filter((x) => x !== null);

    if (!WHATSAPP_NUMBER) { toast("WhatsApp number not set (products.js)"); return; }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  applyLang();
})();
