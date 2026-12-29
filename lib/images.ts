import type { Tradition } from "@/lib/types/tradition";

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export type PageHeroKey =
  | "home"
  | "home-mobile"
  | "vastu"
  | "feng-shui"
  | "spiritual"
  | "wellness"
  | "consultation"
  | "kit-builder"
  | "corporate"
  | "subscriptions"
  | "digital"
  | "about"
  | "learn";

const TRADITION_TO_SLUG: Record<Tradition, string> = {
  HINDU: "hindu",
  ISLAMIC: "islamic",
  JAIN: "jain",
  SIKH: "sikh",
  BUDDHIST: "buddhist",
  CHRISTIAN: "christian",
  JEWISH: "jewish",
  CHINESE: "chinese",
  FENG_SHUI: "chinese",
  GLOBAL_CULTURAL: "global",
  VASTU: "global",
  UNIVERSAL: "global",
};

const HERO_META: Record<PageHeroKey, { alt: string; width: number; height: number }> = {
  home: {
    alt: "Calm sunlit living room with brass Vastu pyramid and linen accents",
    width: 1600,
    height: 900,
  },
  "home-mobile": {
    alt: "Calm sunlit living corner with brass Vastu pyramid and botanicals",
    width: 1200,
    height: 1500,
  },
  vastu: {
    alt: "Light-filled Vastu living space arranged with brass and natural wood",
    width: 1600,
    height: 900,
  },
  "feng-shui": {
    alt: "Harmonious Feng Shui room with jade, bamboo, and natural stone",
    width: 1600,
    height: 900,
  },
  spiritual: {
    alt: "Respectful sacred altar arrangement in warm natural daylight",
    width: 1600,
    height: 900,
  },
  wellness: {
    alt: "Minimalist meditation corner with linen cushion, singing bowl, and incense",
    width: 1600,
    height: 900,
  },
  consultation: {
    alt: "Architectural floor plan with brass compass on a linen desk",
    width: 1600,
    height: 900,
  },
  "kit-builder": {
    alt: "Curated wooden harmony gift box with brass, crystal, and guide booklet",
    width: 1600,
    height: 900,
  },
  corporate: {
    alt: "Premium corporate wellness gift boxes arranged on travertine stone",
    width: 1600,
    height: 900,
  },
  subscriptions: {
    alt: "Monthly mindfulness ritual box with journal, incense, and crystal",
    width: 1600,
    height: 900,
  },
  digital: {
    alt: "Printed and digital Vastu and mindfulness guides on a linen desk",
    width: 1600,
    height: 900,
  },
  about: {
    alt: "Artisan hands crafting a brass spiritual piece in warm workshop light",
    width: 1600,
    height: 900,
  },
  learn: {
    alt: "Open linen-bound harmony journal beside a ceramic cup and brass compass",
    width: 1600,
    height: 900,
  },
};

const CATEGORY_ALTS: Record<string, string> = {
  "rudraksha-malas": "Hand-strung sacred prayer beads on natural linen",
  yantras: "Engraved brass sacred geometry yantra on ivory stone",
  idols: "Handcrafted brass spiritual statue on a wooden plinth",
  "prayer-accessories": "Traditional prayer lamp, bell, and ritual tray on stone",
  crystals: "Natural raw crystal cluster catching soft morning sunlight",
  "feng-shui-decor": "Balanced Feng Shui brass and jade harmony decor",
  "vastu-products": "Polished copper Vastu pyramid on travertine stone",
  jewellery: "Minimalist spiritual pendant and gemstone bracelet on linen",
  incense: "Artisan botanical incense sticks with ceramic holder",
  meditation: "Linen meditation cushion and hand-hammered singing bowl",
  books: "Clothbound mindfulness journal and illustrated guide booklet",
  "wall-art": "Framed minimalist sacred geometry and serene nature wall art",
};

const TRADITION_ALTS: Record<string, string> = {
  hindu: "Brass diya, lotus bowl, and sacred prayer essentials on ivory linen",
  islamic: "Geometric patterned prayer mat, wooden tasbih beads, and brass lantern",
  jain: "Serene white marble lotus and brass lamp on clean stone",
  sikh: "Brass prayer bowl, kara bangle, and warm saffron linen cloth",
  buddhist: "Tibetan singing bowl, wooden mala beads, and serene lotus stone",
  christian: "Olive wood cross, beeswax candle, and linen prayer journal",
  jewish: "Minimalist brass Shabbat candlesticks and linen cover on stone",
  chinese: "Jade harmony piece, bamboo sprig, and ceramic tea vessel",
  global: "Natural crystal, botanical incense, and linen wellness journal",
};

const GOAL_ALTS: Record<string, string> = {
  wealth: "Citrine crystal, pyrite stone, and brass abundance bowl on linen",
  business: "Polished brass tortoise and copper pyramid on an oak desk",
  love: "Pair of smooth rose quartz spheres on warm ivory linen",
  peace: "Hand-hammered singing bowl and white ceramic diffuser in soft light",
  "student-focus": "Clear quartz point, brass lamp, and open study journal",
  "home-harmony": "Balanced five-element decor with greenery and brass accent",
  career: "Rising sun brass wall emblem and natural green aventurine",
  "spiritual-growth": "Wooden meditation beads, linen cushion, and brass diya",
};

const SPACE_ALTS: Record<string, string> = {
  home: "Bright serene living room with linen sofa and brass Vastu accent",
  office: "Minimalist oak work desk with brass pyramid and natural light",
  shop: "Welcoming boutique counter with warm wood, greenery, and brass bowl",
  factory: "Clean bright modern workspace with balanced copper Vastu accents",
  bedroom: "Calm ivory linen bedroom with soft morning light and rose quartz",
  study: "Quiet wooden study desk with clear crystal, book, and brass lamp",
  entrance: "Sunlit home foyer with brass bell, indoor plant, and stone console",
  "living-room": "Airy living room with travertine table and balanced natural decor",
};

const COLLECTION_ALTS: Record<string, string> = {
  "vastu-home-harmony": "Home Shanti Vastu gift box with copper pyramid and brass lamp",
  "office-business": "Executive desk harmony set with brass tortoise and crystal",
  "wealth-prosperity": "Abundance gift set with citrine, pyrite, and brass bowl",
  "hindu-sacred": "Hindu sacred puja gift box with brass diya and prayer beads",
  "jain-sikh": "Serene brass and marble contemplation gift set on linen",
  "islamic-harmony": "Prayer mat, wooden tasbih beads, and brass lantern gift set",
  "buddhist-mindfulness": "Singing bowl, mala beads, and incense mindfulness box",
  "christian-jewish-global": "Olive wood and beeswax candle contemplation gift set",
  "wellness-calm": "Herbal incense, linen eye pillow, and crystal calm box",
  "relationships-family": "Rose quartz pair and warm brass candle family gift set",
};

const ARTICLE_ALTS: Record<string, string> = {
  "vastu-basics": "Brass compass beside a sunlit home floor plan on linen",
  "crystal-care": "Clear quartz and amethyst crystals resting in morning sunlight",
  "mindful-morning-ritual": "Ceramic tea cup, journal, and lit incense stick at dawn",
  "five-elements-at-home": "Stone, wood, water bowl, brass candle, and green leaf arrangement",
  "vastu-for-entrance": "Clean sunlit entryway with brass accent and green plant",
  "bedroom-harmony-guide": "Soft ivory linen bedding with rose quartz on a wooden nightstand",
  "office-desk-vastu": "Organized wooden desk with brass tortoise and indoor plant",
  "rudraksha-care": "Natural rudraksha mala beads resting on a clean linen cloth",
  "meditation-for-beginners": "Quiet meditation cushion and singing bowl in soft daylight",
  "diwali-puja-guide": "Warm glowing brass diyas arranged on a stone tray",
  "ramadan-preparation": "Intricate brass lantern, prayer mat, and tasbih in warm light",
  "study-room-focus": "Tidy study table with open notebook, clear quartz, and daylight",
};

const PLACEHOLDER_FALLBACK = "/placeholders/featured-vastu.svg";

/** Deterministic FNV-1a 32-bit hash for stable image variant selection. */
function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const MULTI_VARIANT_COMBOS = new Set([
  "books--UNIVERSAL",
  "wall-art--UNIVERSAL",
  "vastu-products--VASTU",
  "crystals--UNIVERSAL",
  "books--HINDU",
]);

function isPlaceholderUrl(url?: string): boolean {
  return !url || url.includes("/placeholders/");
}

const HERO_SRC_OVERRIDES: Partial<Record<PageHeroKey, string>> = {
  corporate: "/images/hero/kit-builder.webp",
  subscriptions: "/images/hero/wellness.webp",
  learn: "/images/hero/consultation.webp",
  "feng-shui": "/images/hero/vastu.webp",
};

export function pageHero(key: PageHeroKey): ImageAsset {
  const meta = HERO_META[key] ?? HERO_META.home;
  return {
    src: HERO_SRC_OVERRIDES[key] ?? `/images/hero/${key}.webp`,
    alt: meta.alt,
    width: meta.width,
    height: meta.height,
  };
}

export function categoryImage(slug: string): ImageAsset {
  return {
    src: `/images/categories/${slug}.webp`,
    alt: CATEGORY_ALTS[slug] ?? `${slug.replace(/-/g, " ")} collection`,
    width: 1200,
    height: 1200,
  };
}

export function traditionImage(slug: string): ImageAsset {
  return {
    src: `/images/traditions/${slug}.webp`,
    alt: TRADITION_ALTS[slug] ?? `${slug} sacred tradition collection`,
    width: 1200,
    height: 1200,
  };
}

export function goalImage(slug: string): ImageAsset {
  return {
    src: `/images/goals/${slug}.webp`,
    alt: GOAL_ALTS[slug] ?? `${slug.replace(/-/g, " ")} harmony essentials`,
    width: 1200,
    height: 1200,
  };
}

export function spaceImage(slug: string): ImageAsset {
  return {
    src: `/images/spaces/${slug}.webp`,
    alt: SPACE_ALTS[slug] ?? `${slug.replace(/-/g, " ")} Vastu space`,
    width: 1200,
    height: 1200,
  };
}

export function collectionImage(slug: string): ImageAsset {
  return {
    src: `/images/collections/${slug}.webp`,
    alt: COLLECTION_ALTS[slug] ?? `${slug.replace(/-/g, " ")} gift collection`,
    width: 1200,
    height: 1200,
  };
}

export function articleImage(slug: string): ImageAsset {
  return {
    src: `/images/articles/${slug}.webp`,
    alt: ARTICLE_ALTS[slug] ?? `${slug.replace(/-/g, " ")} guide`,
    width: 1200,
    height: 1200,
  };
}

export function digitalImage(slug: string, name?: string): ImageAsset {
  return {
    src: `/images/digital/${slug}.webp`,
    alt: name ? `${name} — digital guide and audio experience` : `${slug.replace(/-/g, " ")} digital experience`,
    width: 1200,
    height: 1200,
  };
}

export function subscriptionImage(slug: string, name?: string): ImageAsset {
  return {
    src: `/images/subscriptions/${slug}.webp`,
    alt: name ? `${name} monthly harmony box` : `${slug.replace(/-/g, " ")} subscription box`,
    width: 1200,
    height: 1200,
  };
}

export function consultationImage(slug: string, name?: string): ImageAsset {
  return {
    src: `/images/consultations/${slug}.webp`,
    alt: name ? `${name} consultation` : `${slug.replace(/-/g, " ")} consultation`,
    width: 1200,
    height: 1200,
  };
}

export function productComboImagePath(
  categorySlug: string,
  tradition: Tradition,
  slug: string,
  index = 0
): string {
  const combo = `${categorySlug}--${tradition}`;
  if (MULTI_VARIANT_COMBOS.has(combo)) {
    const variant = ((hashSlug(slug) + index) % 3) + 1;
    return variant === 1
      ? `/images/products/${combo}.webp`
      : `/images/products/${combo}-v${variant}.webp`;
  }
  if (index > 0) {
    return `/images/categories/${categorySlug}.webp`;
  }
  return `/images/products/${combo}.webp`;
}

export function productImage(
  product: {
    slug: string;
    name: string;
    categorySlug?: string;
    tradition?: Tradition;
    images?: Array<{ url: string; alt?: string }>;
  },
  index = 0
): ImageAsset {
  if (index === 0 && product.slug) {
    const catAlt = product.categorySlug ? CATEGORY_ALTS[product.categorySlug] : undefined;
    const explicitAlt = product.images?.[0]?.alt;
    const resolvedSrc =
      product.slug === "brass-wealth-bowl"
        ? "/images/products/brass-wealth-bowl-raw.jpg"
        : `/images/products/${product.slug}.webp`;
    return {
      src: resolvedSrc,
      alt:
        explicitAlt ||
        (catAlt ? `${product.name} — ${catAlt.toLowerCase()}` : `${product.name} — artisan Vastu & spiritual piece`),
      width: 1200,
      height: 1200,
    };
  }

  const explicit = product.images?.[index];
  if (explicit && !isPlaceholderUrl(explicit.url)) {
    return {
      src: explicit.url,
      alt: explicit.alt || `${product.name} — detail view`,
      width: 1200,
      height: 1200,
    };
  }

  if (product.categorySlug) {
    const cat = categoryImage(product.categorySlug);
    return { ...cat, alt: `${product.name} — ${cat.alt.toLowerCase()}` };
  }

  if (product.tradition) {
    const trad = traditionImage(TRADITION_TO_SLUG[product.tradition] ?? "global");
    return { ...trad, alt: `${product.name} — ${trad.alt.toLowerCase()}` };
  }

  return {
    src: PLACEHOLDER_FALLBACK,
    alt: `${product.name} — Soul & Harmony`,
    width: 1200,
    height: 1200,
  };
}

export function packageImage(
  pkg: {
    slug: string;
    name: string;
    collectionSlug?: string;
    boxType?: "STANDARD" | "PREMIUM" | "LUXURY";
    image?: { url: string; alt?: string };
    images?: Array<{ url: string; alt?: string }>;
  },
  index = 0
): ImageAsset {
  if (index === 0 && pkg.image?.url && !isPlaceholderUrl(pkg.image.url)) {
    return {
      src: pkg.image.url,
      alt: pkg.image.alt || `${pkg.name} curated harmony gift set`,
      width: 1200,
      height: 1200,
    };
  }

  const explicit = pkg.images?.[index];
  if (explicit && !isPlaceholderUrl(explicit.url)) {
    return {
      src: explicit.url,
      alt: explicit.alt || `${pkg.name} curated harmony package`,
      width: 1200,
      height: 1200,
    };
  }

  if (index > 0) {
    const box = (pkg.boxType ?? "STANDARD").toLowerCase();
    return {
      src: `/images/packages/box-${box}.webp`,
      alt: `${pkg.name} — ${box} keepsake gift box`,
      width: 1200,
      height: 1200,
    };
  }

  if (pkg.collectionSlug) {
    const col = collectionImage(pkg.collectionSlug);
    return {
      src: col.src,
      alt: `${pkg.name} — ${col.alt.toLowerCase()}`,
      width: 1200,
      height: 1200,
    };
  }

  return {
    src: "/images/packages/curated-gift-packages.webp",
    alt: `${pkg.name} curated harmony package`,
    width: 1200,
    height: 1200,
  };
}
