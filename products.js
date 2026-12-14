/* =========================================================
   HEMANI TRADELINKS — SETTINGS
   ---------------------------------------------------------
   The product list (sections, products, sizes, prices, photos) lives in
   data/catalog.json and is edited from the admin page at /admin.
   ========================================================= */

const WHATSAPP_NUMBER = "917021620198"; // Sajju Bhai — all orders go here
const WHATSAPP_NAME = "Sajju Bhai";
const SHOW_ESTIMATED_TOTAL = true;     // false = hide the rupee total in the basket and message

const LANGS = { en: "English", hi: "हिंदी", gu: "ગુજરાતી" };

const UNITS = {
  kg:     { en: "kg",     hi: "किलो",   gu: "કિલો" },
  litre:  { en: "litre",  hi: "लीटर",   gu: "લિટર" },
  packet: { en: "packet", hi: "पैकेट",  gu: "પેકેટ" },
  piece:  { en: "piece",  hi: "नग",     gu: "નંગ" },
  box:    { en: "box",    hi: "बॉक्स",   gu: "બોક્સ" },
  bundle: { en: "bundle", hi: "बंडल",   gu: "બંડલ" },
  bottle: { en: "bottle", hi: "बोतल",   gu: "બોટલ" },
  can:    { en: "can",    hi: "कैन",    gu: "કેન" },
  jar:    { en: "jar",    hi: "डिब्बा",  gu: "ડબ્બો" },
  bag:    { en: "bag",    hi: "बोरी",   gu: "બોરી" },
};
