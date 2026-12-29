/**
 * Generates mock catalogue data from docs/source/packages-catalogue.md.
 *
 *   node scripts/generate-catalogue-data.mjs
 *
 * Writes: data/products.json (keeps the original 21 products), data/packages.json,
 * data/kitRules.json, data/REVIEW-NEEDED.md, data/products-review.csv.
 * All generated texts are marked `draft: true` and must be reviewed by the business.
 * Re-running is safe: generated products are rebuilt from the catalogue every time.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const has = (s, words) => words.some((w) => s.includes(w));

// ---------------------------------------------------------------------------
// 1. Parse the catalogue
// ---------------------------------------------------------------------------
const COLLECTION_SLUGS = [
  "vastu-home-harmony",
  "office-business",
  "wealth-prosperity",
  "hindu-sacred",
  "jain-sikh",
  "islamic-harmony",
  "buddhist-mindfulness",
  "christian-jewish-global",
  "wellness-calm",
  "relationships-family",
];
const collectionsMeta = JSON.parse(read("data/package-collections.json"));
const collectionName = (slug) => collectionsMeta.find((c) => c.slug === slug)?.name ?? slug;

// The catalogue source lives in the repo-level docs/ folder (one level above frontend/).
const md = read("../docs/source/packages-catalogue.md");
const catalogue = [];
let collectionIdx = -1;
let current = null;
for (const line of md.split(/\r?\n/)) {
  if (/^## COLLECTION \d+/i.test(line)) collectionIdx++;
  const pkg = line.match(/^### (\d+)\.\s+(.+)$/);
  if (pkg) {
    current = { number: Number(pkg[1]), name: pkg[2].trim(), collectionIdx, items: [] };
    catalogue.push(current);
    continue;
  }
  const item = line.match(/^- (.+)$/);
  if (item && current) {
    const raw = item[1].trim();
    const opt = raw.match(/^(.*)\((Hindu|Feng Shui) option\)\s*$/i);
    current.items.push(
      opt
        ? { name: opt[1].trim(), option: opt[2].toLowerCase() === "hindu" ? "HINDU" : "FENG_SHUI" }
        : { name: raw }
    );
  }
}

// Sacred context of each catalogue section (used for generic devotional items).
function contextTradition(number, idx) {
  if (idx === 3) return "HINDU";
  if (idx === 4) return number <= 76 ? "JAIN" : "SIKH";
  if (idx === 5) return "ISLAMIC";
  if (idx === 6) return "BUDDHIST";
  if (idx === 7) return number <= 97 ? "CHRISTIAN" : number === 98 ? "JEWISH" : "GLOBAL_CULTURAL";
  return null;
}
const TRAD_LABEL = {
  HINDU: "Hindu", ISLAMIC: "Islamic", JAIN: "Jain", SIKH: "Sikh", BUDDHIST: "Buddhist",
  CHRISTIAN: "Christian", JEWISH: "Jewish", CHINESE: "Chinese", GLOBAL_CULTURAL: "Global Cultural",
  VASTU: "Vastu", FENG_SHUI: "Feng Shui", UNIVERSAL: "Universal",
};

// ---------------------------------------------------------------------------
// 2. Aliases: different spellings of the same product -> one canonical name
// ---------------------------------------------------------------------------
const ALIASES = {
  "copper vastu pyramid": "@prod-1", "copper pyramid": "@prod-1",
  "brass kamdhenu cow": "@prod-2", "kamdhenu cow": "@prod-2",
  "brass vastu tortoise": "@prod-3", "brass tortoise": "@prod-3",
  "amethyst crystal": "@prod-5",
  "pyrite crystal": "@prod-6",
  "rose quartz": "@prod-7", "rose quartz crystal": "@prod-7", "rose quartz decor": "@prod-7",
  bell: "Brass Puja Bell",
  "rudraksha mala": "@prod-9", "authenticity-verified rudraksha mala": "@prod-9",
  "verified rudraksha mala": "@prod-9",
  tasbih: "@prod-10",
  "singing bowl": "@prod-11",
  "incense holder": "@prod-13",
  "gratitude journal": "@prod-14",
  "affirmation cards": "@prod-17", "positive affirmation cards": "@prod-17",
  "positive living affirmation cards": "@prod-17",
  "brass diya": "@prod-18", "decorative diya": "@prod-18",
  "habit tracker": "@prod-21", "positive habit tracker": "@prod-21",
  "decorative crystal ball": "Crystal Ball",
  "brass sun hanging": "Brass Sun Wall Hanging", "brass sun decor": "Brass Sun Wall Hanging",
  "seven horses painting": "Seven Horses Wall Art",
  "seven running horses painting": "Seven Horses Wall Art",
  "decorative indoor plant": "Indoor Plant", "decorative plant": "Indoor Plant",
  "brass swastik decor": "Brass Swastik Wall Hanging",
  "five-element decor": "Five-Element Decor Set", "five-element decorative set": "Five-Element Decor Set",
  "vastu direction compass": "Vastu Compass",
  "small crystal decor": "Crystal Decor",
  "study desk organizer": "Desk Organizer",
  "indoor bamboo plant": "Lucky Bamboo",
  "small brass tortoise": "Brass Desk Tortoise",
  "saraswati frame": "Saraswati Desk Frame",
  "puja thali": "Brass Puja Thali",
  "sphatik japa mala": "Sphatik Mala",
  "prayer mat": "Premium Prayer Mat",
  "quran stand": "Quran Stand (Rehal)",
  "daily dua booklet": "Dua Booklet",
  "islamic calligraphy": "Islamic Calligraphy Frame",
  "islamic calligraphy decor": "Islamic Calligraphy Frame",
  "premium alcohol-free attar": "Premium Attar",
  "lavender fragrance": "Lavender Fragrance Diffuser",
  "scented candle": "Aromatherapy Candle",
  "soft led ambient light": "LED Ambient Light", "ambient light": "LED Ambient Light",
  "confidence affirmations": "Confidence Cards",
  "jain prayer booklet": "Jain Prayer Book",
  "prayer mala": "Jain Prayer Mala", "meditation mala": "Jain Prayer Mala",
  "navkar mantra cards": "Navkar Mantra Cards",
  "relaxation audio qr": "Guided Audio QR", "digital audio qr": "Guided Audio QR",
};

// Items that are packaging, not products. They are kept on the package as `packaging`.
const isPackaging = (n) =>
  /gift box|gift pouch|storage pouch|travel pouch|prayer pouch|storage box/i.test(n) &&
  !/japanese/i.test(n);

// Generic items whose tradition depends on the package they are in.
const CONTEXT_ITEMS = new Set([
  "devotional cards", "devotional booklet", "devotional journal", "prayer booklet",
  "prayer journal", "prayer accessories", "puja accessories", "decorative cloth",
  "premium display stand", "spiritual journal", "spiritual information booklet",
  "sphatik mala", "chandan mala",
]);

// ---------------------------------------------------------------------------
// 3. Classifiers
// ---------------------------------------------------------------------------
const TRAD_RULES = [
  ["ISLAMIC", ["tasbih", "quran", "dua", "islamic", "attar", "bakhoor", "oud", "allah", "ayatul",
    "ramadan", "eid", "nikah", "salah", "qibla", "travel prayer mat", "premium prayer mat"]],
  ["JAIN", ["jain", "navkar", "mahavir", "samayik", "paryushan", "ashtamangala", "ahimsa"]],
  ["SIKH", ["kara", "gutka", "nitnem", "gurbani", "khanda", "ik onkar", "rumala", "seva", "sikh",
    "gurpurab"]],
  ["BUDDHIST", ["buddha", "bodhi", "tibetan", "prayer wheel", "singing bowl", "zen", "sand and rake",
    "mantra cards", "lotus decor", "compassion cards", "wooden striker", "cushion ring",
    "kindness journal"]],
  ["CHRISTIAN", ["rosary", "cross", "scripture", "guardian angel", "nativity", "christmas"]],
  ["JEWISH", ["shabbat", "kiddush", "mezuzah", "holiday learning"]],
  ["GLOBAL_CULTURAL", ["nazar decorative", "blue glass", "nazar keychain", "maneki", "daruma",
    "japanese", "cultural meaning", "cultural information"]],
  ["FENG_SHUI", ["chinese lucky coins", "wealth ship", "mandarin duck"]],
  ["HINDU", ["om wall", "swastik", "kamdhenu", "kalash", "puja", "saraswati", "ganesh", "lakshmi",
    "hanuman", "shivling", "shiva", "krishna", "durga", "tulsi", "kamal gatta", "kumkum", "sindoor",
    "conch", "yantra", "navgraha", "navratna", "diwali", "navratri", "toran", "rangoli", "modak",
    "japa counter", "rudraksha", "cotton wicks", "peacock", "chandan", "sphatik",
    "educational prayer", "brass shiva", "bell"]],
  ["VASTU", ["vastu", "pyramid", "tortoise", "elephant", "seven horses", "sun wall", "five-element",
    "five element", "nazar symbol", "nazar wall", "entrance symbol", "direction guide",
    "placement guide", "helix", "wood decorative element", "brass metal decor",
    "ceramic earth element", "candle / fire element", "factory layout", "industrial space"]],
];
const UNIVERSAL_FIRST = ["meditation bell", "decorative entrance bell", "meditation cushion",
  "meditation timer", "meditation guide", "meditation mat", "study desk frame",
  "student focus journal", "care guide", "storage"];

function classifyTradition(nameLc) {
  if (has(nameLc, UNIVERSAL_FIRST)) return "UNIVERSAL";
  for (const [t, words] of TRAD_RULES) if (has(nameLc, words)) return t;
  return "UNIVERSAL";
}

function classifyCategory(n, tradition) {
  if (has(n, ["yantra"])) return "yantras";
  if (has(n, ["rumala", "candleholder", "quran stand", "kiddush"])) return "prayer-accessories";
  if (!n.includes("stand") && has(n, ["journal", "planner", "cards", " card", "guide", "booklet",
    "book", "tracker", "checklist", "worksheet", "calendar", "notebook", "documentation", "qr",
    "vision board", "stencils", "bookmark"])) return n.includes("meditation membership") ? "meditation" : "books";
  if (has(n, ["rudraksha", "mala", "tasbih", "rosary", "japa counter", "tasbih counter"]))
    return "rudraksha-malas";
  if (has(n, ["bracelet", "pendant", "kara", "keychain"])) return "jewellery";
  if (has(n, ["idol", "statue", "shivling", "figurine", "figure", "kamdhenu", "nativity"]))
    return "idols";
  if (has(n, ["crystal", "quartz", "amethyst", "pyrite", "citrine", "fluorite", "tiger eye",
    "carnelian", "stone", "tower"])) return "crystals";
  if (has(n, ["incense", "attar", "oud", "bakhoor", "fragrance", "candle", "diffuser", "camphor"]))
    return "incense";
  if (has(n, ["meditation", "singing bowl", "striker", "cushion", "zen", "sand and rake",
    "prayer wheel", "timer", "sleep mask"])) return "meditation";
  if (has(n, ["journal", "planner", "cards", "card", "guide", "booklet", "book", "tracker",
    "checklist", "worksheet", "calendar", "notebook", "documentation", "qr", "vision board",
    "stencils", "bookmark"])) return "books";
  if (tradition === "VASTU") return "vastu-products";
  if (tradition === "FENG_SHUI" || has(n, ["bamboo", "fountain", "lucky coins"]))
    return "feng-shui-decor";
  if (has(n, ["frame", "wall art", "painting", "calligraphy", "hanging", "flags", "toran", "decor",
    "plant", "light", "organizer", "buddha art", "stand", "holder", "box", "keepsake", "token", "bowl"]))
    return "wall-art";
  return tradition === "UNIVERSAL" ? "wall-art" : "prayer-accessories";
}
const CATEGORY_NAMES = Object.fromEntries(
  JSON.parse(read("data/categories.json")).map((c) => [c.slug, c.name])
);

function classifyMaterial(n, category) {
  if (has(n, ["copper", "kalash"])) return "Copper";
  if (has(n, ["brass", "diya", "thali", "bell", "kara", "conch"])) return "Brass";
  if (category === "crystals" || has(n, ["sphatik", "quartz", "crystal", "citrine", "aventurine",
    "carnelian", "tiger eye", "navratna"])) return "Crystal";
  if (has(n, ["rudraksha", "bodhi", "tulsi", "chandan", "wooden", "wood", "rosary", "stand",
    "kamal gatta", "bamboo", "tasbih", "daruma", "striker"])) return "Wood & Seed";
  if (category === "books") return "Paper & Linen";
  if (has(n, ["mat", "cushion", "cloth", "rumala", "flags", "cover", "mask", "pouch"]))
    return "Cotton & Fabric";
  if (has(n, ["glass", "nazar", "ceramic", "cup", "candleholder", "maneki", "lotus"]))
    return "Glass & Ceramic";
  if (category === "incense") return "Fragrance & Wax";
  if (has(n, ["plant", "garden"])) return "Live Plant";
  return "Mixed Media";
}

const PRICE_RULES = [
  [["premium singing bowl"], 499900], [["luxury", "premium pyrite"], 249900],
  [["seven horses premium"], 349900], [["premium brass tortoise"], 299900],
  [["water fountain", "decorative water fountain"], 299900], [["nativity", "shabbat"], 249900],
  [["idol", "statue"], 249900], [["kiddush", "oud", "pyramid set", "five-element decor set"], 199900],
  [["premium prayer mat", "brass elephant"], 199900], [["shivling"], 189900],
  [["sun wall hanging", "calligraphy frame", "ayatul", "99 names"], 179900],
  [["seven horses wall art", "wall art", "painting"], 149900],
  [["premium attar", "citrine tower", "navratna", "prayer wheel", "meditation cushion"], 149900],
  [["led ambient", "diffuser", "cross pendant", "mezuzah", "zen garden", "bakhoor burner",
    "travel prayer mat"], 129900],
  [["thali", "quran stand"], 119900],
  [["wealth ship"], 199900],
  [["rudraksha bracelet", "pen holder", "maneki", "vastu compass", "qibla compass", "mandarin duck"], 99900],
  [["crystal ball", "desk decor", "angel", "frame", "buddha art"], 89900],
  [["premium planner", "leather", "premium financial journal", "premium notebook"], 89900],
  [["bracelet", "mala", "kalash", "organizer", "om wall", "wall hanging", "indoor plant kit", "keepsake", "kara"], 79900],
  [["yantra"], 79900],
  [["book stand", "quran cover", "analog timer", "diya set", "crystal decor", "japanese"], 69900],
  [["crystal", "quartz", "stone", "fluorite", "carnelian", "citrine", "tiger eye", "cross",
    "brass desk tortoise", "planner", "meditation timer", "bakhoor", "seven horses mini"], 59900],
  [["journal", "candle", "bell", "plant", "savings box", "conch", "rumala", "sphatik", "daruma",
    "wealth bowl", "cover", "toran"], 49900],
  [["vision board", "tasbih", "flags", "sleep mask", "lucky bamboo", "nazar"], 39900],
  [["sand and rake"], 34900],
  [["cards", "counter", "calendar", "stencils", "sindoor", "kumkum", "book"], 29900],
  [["tracker", "mini lucky bamboo"], 24900],
  [["guide", "booklet", "qr", "keychain", "token", "bookmark"], 19900],
  [["checklist", "worksheet", "documentation"], 14900],
  [["greeting card", "wicks", "card"], 9900],
];
function classifyPrice(n) {
  for (const [words, price] of PRICE_RULES) if (has(n, words)) return price;
  return 49900;
}
const compareAt = (p) => Math.ceil((p * 1.25) / 10000) * 10000 - 100;

const GOAL_WORDS = {
  wealth: ["pyrite", "citrine", "aventurine", "wealth", "money", "savings", "financial", "coins",
    "lakshmi", "kamal", "seven horses", "kamdhenu", "budget", "income", "shri yantra", "cash"],
  business: ["business", "office", "desk", "ceo", "executive", "sales", "shop", "cash", "startup",
    "leadership", "entrepreneur", "reception", "customer", "workspace", "pen holder", "factory",
    "industrial"],
  career: ["career", "interview", "job", "tiger eye", "carnelian", "confidence", "skills",
    "professional", "goal"],
  love: ["rose quartz", "couple", "love", "relationship", "mandarin", "matching", "anniversary",
    "self-love", "appreciation", "nikah", "memory", "friendship"],
  peace: ["amethyst", "meditation", "relaxation", "sleep", "lavender", "candle", "breathing",
    "singing bowl", "zen", "buddha", "mindfulness", "calm", "grounding", "bedtime", "evening"],
  "student-focus": ["study", "fluorite", "saraswati", "student", "revision", "focus", "book stand",
    "learning", "educational"],
  "home-harmony": ["home", "vastu", "tortoise", "pyramid", "elephant", "sun ", "plant", "entrance",
    "family", "five-element", "five element", "bamboo", "fountain", "nazar", "crystal ball",
    "swastik", "toran"],
  "spiritual-growth": ["mala", "prayer", "puja", "yantra", "devotional", "mantra", "scripture",
    "japa", "rudraksha", "tasbih", "quran", "gurbani", "navkar", "rosary", "idol", "frame"],
};
const SPACE_WORDS = {
  entrance: ["entrance", "sun wall", "nazar", "swastik", "toran", "elephant", "mezuzah"],
  office: ["office", "desk", "business", "executive", "ceo", "workspace", "pen holder", "planner",
    "leadership", "sales"],
  shop: ["shop", "cash", "counter", "retail", "reception", "wealth bowl", "customer"],
  factory: ["factory", "industrial"],
  bedroom: ["bedroom", "rose quartz", "sleep", "lavender", "ambient", "couple", "mandarin"],
  study: ["study", "fluorite", "saraswati", "book stand", "revision", "focus", "student"],
  "living-room": ["seven horses", "crystal ball", "wall art", "painting", "fountain", "calligraphy",
    "five-element", "kamdhenu", "plant"],
};

function direction(n, tradition) {
  if (has(n, ["seven horses"])) return "S";
  if (has(n, ["sun"])) return "E";
  if (has(n, ["tortoise", "wealth", "cash", "pyrite", "citrine", "aventurine", "coins"])) return "N";
  if (has(n, ["rose quartz", "couple", "mandarin", "elephant"])) return "SW";
  if (has(n, ["diya", "candle", "fire"])) return "SE";
  if (has(n, ["fountain", "water", "kamdhenu", "idol", "puja", "kalash", "yantra", "fluorite",
    "saraswati", "study"])) return "NE";
  if (has(n, ["bamboo", "plant", "wood"])) return "E";
  if (has(n, ["five-element", "five element", "pyramid set"])) return "CENTER";
  if (tradition === "VASTU") return "NE";
  return "ANY";
}
const DIR_TEXT = {
  N: "the North zone", NE: "the North-East zone", E: "the East zone", SE: "the South-East zone",
  S: "the South zone", SW: "the South-West zone", W: "the West zone", NW: "the North-West zone",
  CENTER: "the centre (Brahmasthan) of the room",
};

function kindOf(n, category) {
  if (category === "books") {
    if (has(n, ["journal", "notebook"])) return "journal";
    if (has(n, ["planner", "tracker", "checklist", "worksheet", "calendar", "vision board"]))
      return "planner";
    if (has(n, ["cards", "card"])) return "cards";
    if (has(n, ["qr"])) return "digital";
    return "guide";
  }
  if (category === "crystals") return "crystal";
  if (category === "incense") return "fragrance";
  if (category === "jewellery") return "wearable";
  if (category === "rudraksha-malas") return "mala";
  if (has(n, ["plant", "bamboo", "garden"])) return "plant";
  if (has(n, ["mat", "cushion", "cloth", "rumala", "flags", "cover", "mask"])) return "textile";
  return "object";
}

const CARE = {
  journal: "Keep away from moisture and direct sunlight. Store flat when not in use.",
  planner: "Keep away from moisture. Use a gel or ballpoint pen for best results.",
  cards: "Store in the box provided and keep dry. Wipe gently with a dry cloth.",
  guide: "Keep dry and store flat. A printed companion to the products in your set.",
  digital: "Scan the printed QR code with your phone camera. Keep the card safe for repeat access.",
  crystal: "Wipe with a soft dry cloth. Avoid harsh chemicals, prolonged water contact and strong afternoon sun, which can fade some stones.",
  fragrance: "Never leave burning items unattended. Use a heat-safe holder and keep away from children, pets and curtains.",
  wearable: "Remove before bathing, swimming or exercise. Avoid perfume and chemicals; store separately in a soft pouch.",
  mala: "Keep dry and away from perfume and chemicals. Store in a clean pouch and handle with clean hands.",
  plant: "Place in bright, indirect light. Water when the top of the soil is dry; change water weekly for bamboo.",
  textile: "Shake out or spot-clean gently. Air dry in the shade; do not bleach.",
  object: "Dust gently with a soft dry cotton cloth. For brass and copper, polish occasionally with a mild natural cleaner (lemon and salt) and dry completely.",
};

function meaningFor(name, tradition, kind) {
  const label = TRAD_LABEL[tradition];
  if (tradition === "UNIVERSAL") {
    const m = {
      journal: "A space for reflection, gratitude and intention, a simple daily habit welcomed in every tradition.",
      planner: "Turns intentions into small, steady steps. Planning is treated here as a mindful, positive daily practice.",
      cards: "Short prompts that encourage positive thinking, conversation or reflection. Draw one card each day.",
      guide: "A clear, practical companion that explains how to use and care for the items in your set.",
      digital: "Unlocks guided audio or digital content that supports a calm daily routine.",
      crystal: "Natural stones are popular around the world as symbols of intention and as beautiful objects for a mindful space.",
      fragrance: "Gentle fragrance helps mark a moment of calm at the start or end of the day.",
      wearable: "A small daily reminder of your intention, worn close to you.",
      plant: "Living greenery is widely associated with growth, freshness and a welcoming atmosphere.",
      textile: "Creates a dedicated, comfortable place for rest, practice or reflection.",
      object: "A secular, thoughtfully designed piece that brings order, calm or warmth to your space.",
    };
    return m[kind] ?? m.object;
  }
  if (tradition === "VASTU")
    return `In Vastu Shastra, the ${name.toLowerCase()} is used as a symbolic, non-structural remedy to support balance and positive flow in a space.`;
  if (tradition === "FENG_SHUI")
    return `In Feng Shui tradition, the ${name.toLowerCase()} is a symbol associated with harmony and good fortune when placed thoughtfully.`;
  return `Part of the ${label} tradition, this item is offered with respect for its cultural and devotional meaning. Please use it in keeping with your own practice and guidance from your community.`;
}

// ---------------------------------------------------------------------------
// 4. Build products
// ---------------------------------------------------------------------------
const existing = JSON.parse(read("data/products.json")).filter((p) => /^prod-([1-9]|1\d|2[01])$/.test(p.id));
const existingById = new Map(existing.map((p) => [p.id, p]));
const products = new Map(); // key -> product
for (const p of existing) products.set(p.id, p);

const IMAGE_BY_CATEGORY = {
  "vastu-products": "featured-vastu", "feng-shui-decor": "featured-vastu", yantras: "featured-spiritual",
  idols: "featured-spiritual", "rudraksha-malas": "featured-spiritual",
  "prayer-accessories": "featured-spiritual", crystals: "featured-wellness",
  jewellery: "featured-wellness", meditation: "featured-wellness", incense: "featured-wellness",
  books: "featured-kit", "wall-art": "featured-kit",
};

let nextId = 22;
const createdDates = ["2026-10-20", "2026-11-05", "2026-11-18", "2026-12-01", "2026-12-10"];

function ensureProduct(rawName, ctx, optionTradition) {
  let name = rawName.replace(/\s+/g, " ").trim();
  let lc = name.toLowerCase();
  const alias = ALIASES[lc];
  if (alias?.startsWith("@")) return existingById.get(alias.slice(1));
  if (alias) { name = alias; lc = name.toLowerCase(); }

  let tradition = optionTradition ?? classifyTradition(lc);
  if (!optionTradition && CONTEXT_ITEMS.has(lc)) {
    const base = tradition;
    tradition = ctx ?? (base === "UNIVERSAL" ? "UNIVERSAL" : base);
    if (tradition !== base && tradition !== "UNIVERSAL") name = `${name} (${TRAD_LABEL[tradition]})`;
    lc = name.toLowerCase();
  }
  const key = `${tradition}:${lc}`;
  if (products.has(key)) return products.get(key);

  const category = classifyCategory(lc, tradition);
  const material = classifyMaterial(lc, category);
  const pricePaise = classifyPrice(lc);
  const kind = kindOf(lc, category);
  const goals = Object.entries(GOAL_WORDS).filter(([, w]) => has(lc + " ", w)).map(([g]) => g);
  if (tradition !== "UNIVERSAL" && !["VASTU", "FENG_SHUI"].includes(tradition) && !goals.includes("spiritual-growth"))
    goals.push("spiritual-growth");
  let spaces = Object.entries(SPACE_WORDS).filter(([, w]) => has(lc, w)).map(([s]) => s);
  if (!spaces.length) spaces = ["home"];
  else if (!spaces.includes("home") && !["office", "shop", "factory"].some((s) => spaces.includes(s)))
    spaces.unshift("home");

  const tabGroup =
    tradition === "VASTU" || tradition === "FENG_SHUI" || category === "vastu-products"
      ? "vastu"
      : category === "crystals" || category === "jewellery"
        ? "crystals"
        : tradition !== "UNIVERSAL"
          ? "spiritual"
          : "new";
  const id = `prod-${nextId++}`;
  const dir = direction(lc, tradition);
  const img = IMAGE_BY_CATEGORY[category] ?? "featured-kit";
  const seed = nextId * 37;
  const rating = Math.round((4.4 + (seed % 6) / 10) * 10) / 10;
  const placementGuide =
    dir === "ANY"
      ? kind === "wearable"
        ? "Wear daily or keep it with you during your practice."
        : ["journal", "planner", "cards", "guide", "digital"].includes(kind)
          ? "Keep it where you will see it every day, such as a bedside table, study desk or work desk."
          : "Place in a clean, uncluttered and respectful spot in your home or workspace."
      : `Traditionally placed in ${DIR_TEXT[dir]} of your ${spaces.find((s) => s !== "home") ?? "home"}, on a clean, elevated surface.`;

  const product = {
    id,
    slug: slugify(name),
    name,
    tradition,
    category: CATEGORY_NAMES[category],
    categorySlug: category,
    goals: goals.length ? goals : [],
    spaces,
    material,
    tabGroup,
    pricePaise,
    compareAtPaise: compareAt(pricePaise),
    rating: Math.min(rating, 4.9),
    reviewCount: 4 + (seed % 57),
    images: [
      { url: `/placeholders/${img}.svg`, alt: `${name} front view` },
      { url: "/placeholders/featured-kit.svg", alt: `${name} in gift packaging` },
    ],
    badges: seed % 5 === 0 ? ["New"] : seed % 7 === 0 ? ["Artisan Made"] : [],
    shortDesc: "",
    inStock: seed % 23 !== 0,
    isBestseller: false,
    createdAt: createdDates[seed % createdDates.length],
    draft: true,
    description: "",
    meaning: meaningFor(name, tradition, kind),
    placementDirection: dir,
    placementGuide,
    careGuide: CARE[kind],
  };
  const tradPhrase = tradition === "UNIVERSAL" ? "" : ` from our ${TRAD_LABEL[tradition]} collection`;
  product.shortDesc = {
    journal: `A thoughtfully designed ${name.toLowerCase()} for daily reflection${tradPhrase}.`,
    planner: `A practical ${name.toLowerCase()} to turn intentions into steady daily steps.`,
    cards: `A beautifully printed deck of ${name.toLowerCase()} for daily reflection.`,
    guide: `A clear, illustrated ${name.toLowerCase()} that explains placement, use and care.`,
    digital: `A printed QR card that unlocks guided digital content.`,
    crystal: `Natural ${name.toLowerCase()} for a calm, intentional space.`,
    fragrance: `Gentle ${name.toLowerCase()} to create a calm atmosphere.`,
    wearable: `A ${name.toLowerCase()} to wear as a quiet daily reminder of your intention.`,
    mala: `A carefully strung ${name.toLowerCase()}${tradPhrase} for prayer and japa.`,
    plant: `Fresh, easy-care greenery that brings life to your space.`,
    textile: `A comfortable, well-made ${name.toLowerCase()}${tradPhrase}.`,
    object: `A finely finished ${name.toLowerCase()}${tradPhrase}.`,
  }[kind];
  product.description = `${product.shortDesc} Made in ${material.toLowerCase()} with a focus on calm proportions and everyday durability. Suitable for ${spaces.join(", ").replace(/-/g, " ")}. Product photos are illustrative; final finish may vary slightly as many pieces are handmade.`;

  products.set(key, product);
  return product;
}

// ---------------------------------------------------------------------------
// 5. Build packages (with tradition validation)
// ---------------------------------------------------------------------------
const ALLOWED = new Set(["HINDU|VASTU", "VASTU|HINDU", "CHINESE|FENG_SHUI", "FENG_SHUI|CHINESE"]);
const compatible = (a, b) => a === b || a === "UNIVERSAL" || b === "UNIVERSAL" || ALLOWED.has(`${a}|${b}`);
const validSet = (ts) => {
  const s = [...new Set(ts.filter((t) => t !== "UNIVERSAL"))];
  return s.length <= 1 || (s.length === 2 && compatible(s[0], s[1]));
};

// Universal substitutes offered next to "(Hindu option)" / "(Feng Shui option)" items.
const SUBSTITUTES = {
  "saraswati desk frame": "Motivational Desk Frame",
  "brass swastik wall hanging": "Entrance Symbol Decor",
  "mandarin duck decor": "Decorative Candle Set",
};

const COLLECTION_DEFAULT = ["VASTU", "VASTU", "UNIVERSAL"];
const review = { conflicts: [], options: [], packaging: [], notes: [] };
const BESTSELLER_PACKAGES = new Set([1, 2, 11, 26, 27, 46, 57, 81, 89, 101, 111, 25]);

const goalsForPackage = (p, idx) => {
  const n = p.name.toLowerCase();
  const g = new Set();
  const base = ["home-harmony", "business", "wealth", "spiritual-growth", "spiritual-growth",
    "spiritual-growth", "spiritual-growth", "spiritual-growth", "peace", "love"][idx];
  g.add(base);
  if (has(n, ["peace", "relax", "meditation", "buddha", "zen", "sleep", "overthinking", "calm", "japa"])) g.add("peace");
  if (has(n, ["study", "student", "saraswati", "knowledge", "learning"])) g.add("student-focus");
  if (has(n, ["career", "job", "interview", "confidence", "promotion", "sales", "professional", "founder", "entrepreneur"])) g.add("career");
  if (has(n, ["wealth", "prosperity", "money", "lakshmi", "income", "financial", "cash"])) g.add("wealth");
  if (has(n, ["business", "office", "shop", "ceo", "corporate", "factory", "restaurant", "startup", "real estate"])) g.add("business");
  if (has(n, ["love", "relationship", "newlywed", "marriage", "anniversary", "nikah", "self-love", "friendship", "bedroom"])) g.add("love");
  if (has(n, ["home", "family", "apartment", "entrance", "housewarming", "garden", "renovation"])) g.add("home-harmony");
  return [...g];
};

const packages = [];
for (const p of catalogue) {
  const ctx = contextTradition(p.number, p.collectionIdx);
  const lines = [];
  const packaging = [];
  for (const it of p.items) {
    if (isPackaging(it.name)) { packaging.push(it.name); continue; }
    lines.push({ product: ensureProduct(it.name, ctx, it.option), option: it.option, raw: it.name });
  }
  const optionLines = lines.filter((l) => l.option);
  const mainLines = optionLines.length === 1 ? lines.filter((l) => !l.option) : lines.slice();

  // Decide the package tradition from its sacred items.
  const counts = {};
  for (const l of mainLines) if (l.product.tradition !== "UNIVERSAL") counts[l.product.tradition] = (counts[l.product.tradition] ?? 0) + 1;
  const sacred = Object.keys(counts);
  let tradition;
  if (!sacred.length) tradition = ctx ?? "UNIVERSAL";
  else if (validSet(sacred)) {
    tradition = sacred.length === 1 ? sacred[0]
      : sacred.includes("VASTU") ? (p.collectionIdx === 3 ? "HINDU" : "VASTU") : "FENG_SHUI";
  } else {
    const preferred = ctx ?? COLLECTION_DEFAULT[p.collectionIdx] ?? null;
    tradition = sacred.sort((a, b) => counts[b] - counts[a] || (b === preferred) - (a === preferred))[0];
  }

  const kept = [];
  for (const l of mainLines) {
    if (validSet([tradition, ...kept.map((k) => k.product.tradition), l.product.tradition])) kept.push(l);
    else review.conflicts.push({ number: p.number, name: p.name, item: l.raw, itemTradition: l.product.tradition, packageTradition: tradition });
  }

  let alternativeGroup;
  if (optionLines.length === 1) {
    const opt = optionLines[0];
    const subName = SUBSTITUTES[opt.product.name.toLowerCase()] ?? "Gratitude Journal";
    const sub = ensureProduct(subName, null, undefined);
    const optOk = validSet([tradition, ...kept.map((k) => k.product.tradition), opt.product.tradition]);
    alternativeGroup = {
      groupId: "faith-option",
      label: `Choose: ${TRAD_LABEL[opt.option]} option or universal alternative`,
      optionProductIds: optOk ? [opt.product.id, sub.id] : [sub.id],
    };
    review.options.push({ number: p.number, name: p.name, item: opt.raw, substitute: sub.name, offered: optOk });
  } else if (optionLines.length > 1) {
    review.notes.push(`#${p.number} ${p.name}: ${optionLines.length} items are marked "(${TRAD_LABEL[optionLines[0].option]} option)". They are all included, so this is the ${TRAD_LABEL[tradition]} version of the package. Decide whether you also want a universal version.`);
  }
  if (packaging.length) review.packaging.push({ number: p.number, name: p.name, items: packaging });

  const productIds = [...new Set(kept.map((k) => k.product.id))];
  if (productIds.length + (alternativeGroup ? 1 : 0) < 3) {
    review.notes.push(`#${p.number} ${p.name}: only ${productIds.length} item(s) in the source, so it is NOT published. Complete it in the catalogue.`);
    continue;
  }
  const worth = kept.reduce((s, k) => s + k.product.pricePaise, 0);
  const pricePaise = Math.max(49900, Math.round((worth * 0.8) / 10000) * 10000 - 100);
  const nameLc = p.name.toLowerCase();
  const premium = has(nameLc, ["premium", "luxury", "complete", "ceo"]);
  const collectionSlug = COLLECTION_SLUGS[p.collectionIdx];
  const highlights = kept.slice(0, 3).map((k) => k.product.name.toLowerCase());
  const slug = p.number === 1 ? "home-shanti-package" : slugify(p.name);
  const imgByTrad = { VASTU: "featured-vastu", FENG_SHUI: "featured-vastu", UNIVERSAL: "featured-wellness" };

  packages.push({
    id: `pkg-${p.number}`,
    number: p.number,
    slug,
    name: p.name,
    collection: collectionName(collectionSlug),
    collectionSlug,
    tradition,
    goals: goalsForPackage(p, p.collectionIdx),
    boxTypes: premium ? ["PREMIUM", "LUXURY"] : ["STANDARD", "PREMIUM", "LUXURY"],
    itemCount: productIds.length + (alternativeGroup ? 1 : 0),
    pricePaise,
    compareAtPaise: worth,
    image: { url: `/placeholders/${imgByTrad[tradition] ?? "featured-spiritual"}.svg`, alt: `${p.name} curated gift box` },
    shortDesc: `${productIds.length + (alternativeGroup ? 1 : 0)} curated pieces, including ${highlights.slice(0, -1).join(", ")} and ${highlights.at(-1)}, packed in a premium gift box.`,
    productIds,
    ...(alternativeGroup ? { alternativeGroup } : {}),
    ...(packaging.length ? { packaging } : {}),
    isBestseller: BESTSELLER_PACKAGES.has(p.number),
    draft: true,
  });
}
// Package #1 keeps its original curated alternative group (focal piece) as well.
const pkg1 = packages.find((p) => p.number === 1);
if (pkg1 && !pkg1.alternativeGroup)
  pkg1.alternativeGroup = { groupId: "focal-piece", label: "Choose Focal Piece", optionProductIds: ["prod-2", "prod-5", "prod-12"].filter((id) => id !== "prod-12") };

// Products that appear in packages inherit package goals when they have none.
const productList = [...products.values()];
for (const pkg of packages)
  for (const id of pkg.productIds) {
    const prod = productList.find((x) => x.id === id);
    if (prod && !prod.goals.length) prod.goals = pkg.goals.slice(0, 2);
  }
for (const prod of productList) if (!prod.goals.length) prod.goals = ["peace"];

// ---------------------------------------------------------------------------
// 6. Kit rules: every goal x tradition
// ---------------------------------------------------------------------------
const GOALS = JSON.parse(read("data/goals.json")).map((g) => g.slug);
const TRADS = Object.keys(TRAD_LABEL);
const roleOf = (p) =>
  p.categorySlug === "books" ? "GUIDE"
    : ["incense", "prayer-accessories", "jewellery", "crystals"].includes(p.categorySlug) ? "SUPPORT"
      : "CORE";
const kitRules = [];
let ruleId = 1;
for (const goal of GOALS)
  for (const t of TRADS) {
    const own = productList.filter((p) => p.tradition === t && p.inStock);
    const forGoal = own.filter((p) => p.goals.includes(goal));
    const pool = (forGoal.length >= 2 ? forGoal : own).slice().sort((a, b) => a.pricePaise - b.pricePaise);
    const limits = { CORE: 3, SUPPORT: 3, GUIDE: 2 };
    const used = { CORE: 0, SUPPORT: 0, GUIDE: 0 };
    for (const p of pool) {
      const role = roleOf(p);
      if (used[role] >= limits[role]) continue;
      used[role]++;
      kitRules.push({ id: `kr-${ruleId++}`, goal, tradition: t, role, productId: p.id, priority: used[role] });
    }
  }

// ---------------------------------------------------------------------------
// 7. Write files + review report
// ---------------------------------------------------------------------------
write("data/products.json", JSON.stringify(productList, null, 2) + "\n");
write("data/packages.json", JSON.stringify(packages, null, 2) + "\n");
write("data/kitRules.json", JSON.stringify(kitRules, null, 2) + "\n");

const csvEsc = (v) => `"${String(v).replace(/"/g, '""')}"`;
write(
  "data/products-review.csv",
  ["id,name,tradition,category,material,price_inr,compare_at_inr,goals,spaces,draft"]
    .concat(productList.map((p) => [p.id, p.name, p.tradition, p.category, p.material, p.pricePaise / 100,
      (p.compareAtPaise ?? 0) / 100, p.goals.join(" "), p.spaces.join(" "), p.draft ? "yes" : "no"].map(csvEsc).join(",")))
    .join("\n") + "\n"
);

const missing = [];
for (let n = 1; n <= Math.max(120, ...catalogue.map((c) => c.number)); n++)
  if (!catalogue.some((c) => c.number === n)) missing.push(n);

let rep = `# Data review needed (generated ${new Date().toISOString().slice(0, 10)})

Generated by \`node scripts/generate-catalogue-data.mjs\` from \`docs/source/packages-catalogue.md\`.
Everything marked \`draft: true\` (prices, traditions, texts) must be checked by the business team.
Use \`data/products-review.csv\` to review products in Excel or Google Sheets.

**Totals:** ${productList.length} products · ${packages.length} packages · ${kitRules.length} kit rules

## 1. Tradition conflicts: items NOT included in the package
These items would mix two sacred traditions in one package, which breaks the tradition rule.
They were left out of the package. Decide for each one: replace the item, reclassify it (for
example as UNIVERSAL), or move it to a different package.

| # | Package | Item left out | Item tradition | Package tradition |
|---|---|---|---|---|
${review.conflicts.map((c) => `| ${c.number} | ${c.name} | ${c.item} | ${c.itemTradition} | ${c.packageTradition} |`).join("\n") || "| – | none | | | |"}

## 2. "(… option)" items: shown as a choice
| # | Package | Optional item | Universal alternative | Optional item offered? |
|---|---|---|---|---|
${review.options.map((o) => `| ${o.number} | ${o.name} | ${o.item} | ${o.substitute} | ${o.offered ? "yes" : "NO: conflicts with the package tradition"} |`).join("\n")}

${review.notes.map((n) => `- ${n}`).join("\n")}

## 3. Packaging items (not sold as products)
Gift boxes and pouches are treated as packaging, so they are stored in the package's
\`packaging\` field and not listed as products.

${review.packaging.map((p) => `- #${p.number} ${p.name}: ${p.items.join(", ")}`).join("\n")}

## 4. Classification choices to confirm
- Nazar Symbol / Nazar Wall Hanging (Vastu packages) are classified **VASTU** (Indian nazar battu).
  The Turkish Nazar items (#99) are **GLOBAL_CULTURAL**.
- Lucky Bamboo, plants, fountains and crystals are **UNIVERSAL**, so they can appear with any tradition.
- Brass Wealth Ship, Chinese Lucky Coins and Mandarin Duck are **FENG_SHUI**.
- Brass Wealth Bowl is **UNIVERSAL**.
- Meditation cushion, bell, timer and guide are **UNIVERSAL**. Sphatik/Chandan malas are HINDU by
  default, with Jain versions in Jain packages.

## 5. Missing from the source catalogue
${missing.length ? `Packages ${missing.map((n) => `#${n}`).join(", ")} are missing. ` : ""}#118 Housewarming Gift Package is incomplete (only 2 items). Add the rest to
\`docs/source/packages-catalogue.md\` and re-run the generator.
`;
write("data/REVIEW-NEEDED.md", rep);

console.log(`products: ${productList.length}, packages: ${packages.length}, kitRules: ${kitRules.length}, conflicts: ${review.conflicts.length}`);
