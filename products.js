/* =========================================================
   HEMANI TRADELINKS — SETTINGS + PRODUCT CATALOG
   ---------------------------------------------------------
   Orders go to this WhatsApp number (country code + number, digits only).
   No prices are shown on the website — Sajju Bhai shares them on WhatsApp.

   Each product:  [id, category, unit, step, emoji, English, हिंदी, ગુજરાતી]
     - unit:  kg | litre | packet | piece | carton | bundle | bottle
     - step:  how much the quantity goes up/down by (0.5 = half kg)
   To add a photo later, add it to PRODUCT_PHOTOS below:
     PRODUCT_PHOTOS = { onion: "assets/products/onion.jpg", ... }
   ========================================================= */

const WHATSAPP_NUMBER = "917021620198"; // Sajju Bhai — all orders go here
const WHATSAPP_NAME = "Sajju Bhai";

const LANGS = { en: "English", hi: "हिंदी", gu: "ગુજરાતી" };

const UNITS = {
  kg:     { en: "kg",     hi: "किलो",   gu: "કિલો" },
  litre:  { en: "litre",  hi: "लीटर",   gu: "લિટર" },
  packet: { en: "packet", hi: "पैकेट",  gu: "પેકેટ" },
  piece:  { en: "piece",  hi: "नग",     gu: "નંગ" },
  carton: { en: "carton", hi: "कार्टन", gu: "કાર્ટુન" },
  bundle: { en: "bundle", hi: "बंडल",   gu: "બંડલ" },
  bottle: { en: "bottle", hi: "बोतल",   gu: "બોટલ" },
};

const CATEGORIES = [
  { id: "all",      en: "All",                 hi: "सभी",              gu: "બધું" },
  { id: "veg",      en: "Vegetables",          hi: "सब्ज़ी",            gu: "શાકભાજી" },
  { id: "grain",    en: "Rice, Atta & Snacks", hi: "चावल, आटा, नाश्ता", gu: "ચોખા, લોટ, નાસ્તો" },
  { id: "dal",      en: "Dal & Pulses",        hi: "दाल और कठोल",       gu: "દાળ અને કઠોળ" },
  { id: "oil",      en: "Oil, Ghee & Sugar",   hi: "तेल, घी, चीनी",     gu: "તેલ, ઘી, સાકર" },
  { id: "tea",      en: "Tea & Milk",          hi: "चाय और दूध",        gu: "ચા અને દૂધ" },
  { id: "masala",   en: "Masala & Spices",     hi: "मसाले",            gu: "મસાલા" },
  { id: "home",     en: "Cleaning & Personal", hi: "सफ़ाई और ज़रूरी",    gu: "સફાઈ અને જરૂરી" },
  { id: "stove",    en: "Stove Parts",         hi: "स्टोव का सामान",     gu: "સ્ટવનો સામાન" },
  { id: "puja",     en: "Puja Items",          hi: "पूजा सामग्री",       gu: "પૂજા સામગ્રી" },
  { id: "tobacco",  en: "Beedi & Tobacco",     hi: "बीड़ी, तंबाकू",       gu: "બીડી, તંબાકુ" },
];

const PRODUCT_PHOTOS = {
  // onion: "assets/products/onion.jpg",
};

const PRODUCTS = [
  // ---------- Vegetables ----------
  ["onion",    "veg", "kg", 0.5, "🧅", "Onion",                 "प्याज़ (कांदा)",           "કાંદા"],
  ["potato",   "veg", "kg", 0.5, "🥔", "Potato",                "आलू (बटाटा)",             "બટાટા"],
  ["garlic",   "veg", "kg", 0.5, "🧄", "Garlic",                "लहसुन (लसूण)",            "લસણ"],
  ["coconut",  "veg", "piece", 1, "🥥", "Coconut",              "नारियल (नारळ)",           "નારિયેળ"],

  // ---------- Rice, atta & snacks ----------
  ["rice",     "grain", "kg", 1, "🍚", "Rice",                  "चावल (तांदूळ)",           "ચોખા"],
  ["atta",     "grain", "kg", 1, "🌾", "Wheat Flour (Atta)",    "गेहूँ का आटा (गहू पीठ)",   "ઘઉંનો લોટ"],
  ["rava",     "grain", "kg", 1, "🥣", "Rava / Sooji",          "रवा / सूजी",              "રવો"],
  ["poha",     "grain", "kg", 1, "🍘", "Poha (Flattened Rice)", "पोहा",                    "પૌંઆ"],
  ["sev",      "grain", "packet", 1, "🥨", "Sev Packet",        "सेव पैकेट",               "સેવ પાકીટ"],
  ["biscuit",  "grain", "packet", 1, "🍪", "Biscuits",          "बिस्किट",                 "બિસ્કીટ"],
  ["pickle",   "grain", "packet", 1, "🫙", "Pickle (Achar)",    "अचार (लोणचे)",            "અથાણું"],

  // ---------- Dal & pulses ----------
  ["toordal",  "dal", "kg", 1, "🟡", "Toor Dal",                "तूर दाल",                 "તુવેર દાળ"],
  ["moongdal", "dal", "kg", 1, "🟢", "Moong Dal",               "मूंग दाल",                "મગની દાળ"],
  ["chanadal", "dal", "kg", 1, "🟠", "Chana Dal",               "चना दाल",                 "ચણાની દાળ"],
  ["valdal",   "dal", "kg", 1, "🫘", "Val Dal (Field Bean Dal)","वाल दाल (पावटा दाल)",      "વાલની દાળ"],
  ["moong",    "dal", "kg", 1, "🫛", "Whole Moong (Green Gram)","साबुत मूंग",               "મગ"],
  ["chana",    "dal", "kg", 1, "🧆", "Chana (Chickpeas)",       "चना",                     "ચણા"],
  ["vatana",   "dal", "kg", 1, "🟩", "Dried Peas (Vatana)",     "सूखे मटर (वाटाणा)",        "વટાણા"],
  ["chawli",   "dal", "kg", 1, "🤎", "Chawli (Black-eyed Beans)","चवली / लोबिया",           "ચોળા"],

  // ---------- Oil, ghee & sugar ----------
  ["oil",      "oil", "litre", 1, "🛢️", "Cooking Oil",           "खाने का तेल",              "તેલ"],
  ["ghee",     "oil", "packet", 1, "🧈", "Ghee Packet",          "घी पैकेट (तूप)",           "ઘી પાકીટ"],
  ["coconutoil","oil","bottle", 1, "🥥", "Coconut Oil",          "नारियल तेल (खोबरेल)",      "ખોપરેલ"],
  ["sugar",    "oil", "kg", 1, "🍬", "Sugar",                   "चीनी (साखर)",             "સાકર"],
  ["saltpowder","oil","kg", 1, "🧂", "Salt (Powder)",           "पिसा नमक (मीठ पिसलेला)",    "મીઠું (દળેલું)"],
  ["saltwhole","oil", "kg", 1, "🧂", "Salt (Whole / Khada)",    "खड़ा नमक (मीठ अख्खा)",      "મીઠું (આખું)"],

  // ---------- Tea & milk ----------
  ["tea",      "tea", "packet", 1, "🍵", "Tea (Chai Patti)",    "चाय पत्ती (चहा)",          "ચા"],
  ["teamasala","tea", "packet", 1, "🫖", "Tea Masala",          "चाय मसाला",               "ચા મસાલો"],
  ["milkpowder","tea","packet", 1, "🥛", "Milk Powder",         "दूध पाउडर",               "દૂધ પાવડર"],
  ["water",    "tea", "carton", 1, "💧", "Water Bottle Carton", "पानी कार्टन",              "પાણી કાર્ટુન"],

  // ---------- Masala & spices ----------
  ["sabzimasala","masala","packet",1,"🌶️", "Sabzi Masala",        "सब्ज़ी मसाला (भाजी मसाला)",  "શાક મસાલો"],
  ["chillipowder","masala","packet",1,"🌶️","Red Chilli Powder",   "लाल मिर्च पाउडर (तिखट)",    "મરચાં પાવડર"],
  ["haldi",    "masala", "packet", 1, "🟨", "Turmeric (Haldi)",   "हल्दी (हळद)",             "હળદર"],
  ["dhaniya",  "masala", "packet", 1, "🌿", "Coriander Powder",   "धनिया पाउडर",             "ધાણા પાવડર"],
  ["raijeera", "masala", "packet", 1, "⚫", "Mustard & Cumin (Tadka)","राई-जीरा (तड़का)",      "વઘાર (રાઈ-જીરું)"],
  ["sambhar",  "masala", "packet", 1, "🍲", "Sambhar Masala",     "सांभर मसाला",              "સંભાર મસાલો"],
  ["jhinga",   "masala", "packet", 1, "🦐", "Jhinga Powder (Dried Prawn Powder)", "झींगा पाउडर", "ઝીંગા પાઉડર"],
  ["imli",     "masala", "packet", 1, "🟤", "Tamarind (Imli)",    "इमली (अमली)",             "આમલી"],
  ["kokum",    "masala", "packet", 1, "🟣", "Kokum",              "कोकम",                    "કોકમ"],

  // ---------- Cleaning & personal ----------
  ["detergent","home", "packet", 1, "🫧", "Detergent (Surf / Nirma)", "सर्फ / निरमा",         "સર્ફ / નિરમા"],
  ["soap",     "home", "piece", 1, "🧼", "Bath Soap",           "नहाने का साबुन (साबण)",     "સાબુ"],
  ["vim",      "home", "piece", 1, "🍽️", "Vim Bar (Dishwash)",  "विम बार (बर्तन साबुन)",     "વીમ બાર"],
  ["blade",    "home", "packet", 1, "🪒", "Shaving Blade",       "ब्लेड",                   "બ્લેડ"],
  ["toothpaste","home","piece", 1, "🪥", "Toothpaste",          "टूथपेस्ट",                "ટૂથપેસ્ટ"],
  ["toothbrush","home","piece", 1, "🪥", "Toothbrush",          "टूथब्रश",                 "ટૂથબ્રશ"],
  ["gabha",    "home", "kg", 1, "🧶", "Gabha (Cotton Waste for Cleaning)", "गाभा (सफ़ाई का सूती कपड़ा)", "ગાભા"],
  ["matchbox", "home", "packet", 1, "🔥", "Matchbox",           "माचिस",                   "માચીસ"],
  ["lighter",  "home", "piece", 1, "🔥", "Lighter",             "लाइटर",                   "લાઇટર"],
  ["cell",     "home", "piece", 1, "🔋", "Battery Cell",        "सेल (बैटरी)",              "સેલ"],
  ["torch",    "home", "piece", 1, "🔦", "Torch",               "टॉर्च",                   "ટોર્ચ"],

  // ---------- Stove parts ----------
  ["burner",   "stove", "piece", 1, "🔥", "Stove Burner",       "स्टोव बर्नर",              "સ્ટવ બર્નર"],
  ["nipple",   "stove", "piece", 1, "🔩", "Stove Nipple",       "स्टोव निप्पल",             "સ્ટવ નીપલ"],
  ["wick",     "stove", "piece", 1, "🕯️", "Stove Wick (Vati)",  "स्टोव बत्ती (वाती)",        "સ્ટવ વાટ"],
  ["valve",    "stove", "piece", 1, "🔧", "Stove Valve",        "स्टोव वाल्व",              "સ્ટવ વાલ્વ"],
  ["stovepin", "stove", "piece", 1, "📍", "Stove Pin",          "स्टोव पिन",                "સ્ટવ પીન"],
  ["washer",   "stove", "piece", 1, "⭕", "Stove Washer",       "स्टोव वॉशर",               "સ્ટવ વાયસર"],

  // ---------- Puja items ----------
  ["agarbatti","puja", "packet", 1, "🪔", "Agarbatti (Incense Sticks)", "अगरबत्ती",          "અગરબત્તી"],
  ["jyot",     "puja", "packet", 1, "🪔", "Jyot (Diya Wicks)",  "ज्योत बत्ती",              "જ્યોત"],
  ["kumkum",   "puja", "packet", 1, "🔴", "Kumkum",             "कुमकुम (कुंकू)",           "કંકુ"],
  ["cotton",   "puja", "packet", 1, "☁️", "Cotton (Kapus)",     "रुई (कापूस)",              "કપાસ (રૂ)"],
  ["pujaghee", "puja", "packet", 1, "🧈", "Puja Ghee",          "पूजा का घी (पुजेसाठी तूप)",  "પૂજા ઘી"],

  // ---------- Beedi & tobacco ----------
  ["beedi",    "tobacco", "bundle", 1, "🚬", "Beedi",            "बीड़ी",                   "બીડી"],
  ["tobaccojp","tobacco", "packet", 1, "🍂", "Tobacco – J.P",     "तंबाकू J.P",              "તંબાકુ J.P"],
  ["tobaccomh","tobacco", "packet", 1, "🍂", "Tobacco – Mahendra","तंबाकू Mahendra",         "તંબાકુ Mahendra"],
  ["chuna",    "tobacco", "packet", 1, "⚪", "Chuna (Lime Paste)", "चूना",                    "ચૂનો"],
].map(([id, cat, unit, step, emoji, en, hi, gu]) => ({
  id, cat, unit, step, emoji, name: { en, hi, gu }, img: PRODUCT_PHOTOS[id] || "",
}));
