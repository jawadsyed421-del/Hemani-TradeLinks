/* =========================================================
   HEMANI TRADELINKS — SETTINGS
   ---------------------------------------------------------
   The product list (sections, products, sizes, prices, photos) lives in
   data/catalog.json and is edited from the admin page at /admin.
   ========================================================= */

// Every order is sent to BOTH numbers (customer taps Send, then "Also send to" the second one).
// Format: country code + number, no "+" or spaces.
const WHATSAPP_NUMBERS = ["918080870786", "917985180852"];
const WHATSAPP_NUMBER = WHATSAPP_NUMBERS[0]; // main number (used for the footer link)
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
