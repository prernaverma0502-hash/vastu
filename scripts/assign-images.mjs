import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const MULTI_VARIANT_COMBOS = new Set([
  "books--UNIVERSAL",
  "wall-art--UNIVERSAL",
  "vastu-products--VASTU",
  "crystals--UNIVERSAL",
  "books--HINDU",
]);

function hashSlug(slug) {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function productImagePath(categorySlug, tradition, slug, index = 0) {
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

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), "utf8"));
}

function writeJson(relPath, data) {
  fs.writeFileSync(path.join(ROOT, relPath), JSON.stringify(data, null, 2) + "\n", "utf8");
}

// 1. Products — one unique image per product slug
const products = readJson("data/products.json");
for (const p of products) {
  const primary = `/images/products/${p.slug}.webp`;
  p.images = [
    {
      url: primary,
      alt: `${p.name} — ${p.category.toLowerCase()} in ${p.material.toLowerCase()}`,
    },
  ];
}
writeJson("data/products.json", products);

// 2. Packages — one unique image per package slug
const packages = readJson("data/packages.json");
for (const pkg of packages) {
  const box = (pkg.boxType || "STANDARD").toLowerCase();
  pkg.image = {
    url: `/images/packages/${pkg.slug}.webp`,
    alt: `${pkg.name} curated harmony gift set`,
  };
  pkg.images = [
    pkg.image,
    {
      url: `/images/packages/box-${box}.webp`,
      alt: `${pkg.name} in ${box} keepsake gift box`,
    },
  ];
}
writeJson("data/packages.json", packages);

// 3. Articles
const articles = readJson("data/articles.json");
for (const a of articles) {
  a.image = {
    url: `/images/articles/${a.slug}.webp`,
    alt: a.image?.alt || `${a.title} editorial illustration`,
  };
}
writeJson("data/articles.json", articles);

// 4. Traditions
const traditions = readJson("data/traditions.json");
for (const t of traditions) {
  t.heroImage = {
    url: `/images/traditions/${t.slug}.webp`,
    alt: t.heroImage?.alt || `${t.name} sacred collection`,
  };
}
writeJson("data/traditions.json", traditions);

// 5. Navigation featured cards
const nav = readJson("data/navigation.json");
const NAV_FEATURED_IMAGES = {
  vastu: "/images/collections/vastu-home-harmony.webp",
  spiritual: "/images/hero/spiritual.webp",
  shop: "/images/categories/crystals.webp",
  packages: "/images/packages/box-luxury.webp",
  "kit-builder": "/images/hero/kit-builder.webp",
  wellness: "/images/hero/wellness.webp",
  consult: "/images/hero/consultation.webp",
  digital: "/images/hero/digital.webp",
  corporate: "/images/hero/corporate.webp",
};
for (const item of nav.mainMenu || []) {
  if (item.featured && NAV_FEATURED_IMAGES[item.id]) {
    item.featured.image = NAV_FEATURED_IMAGES[item.id];
  }
}
writeJson("data/navigation.json", nav);

// 6. Vastu hero, fengShuiHero, and spaces
const vastu = readJson("data/vastu.json");
if (vastu.vastuHero) {
  vastu.vastuHero.image = "/images/hero/vastu.webp";
}
if (vastu.fengShui?.hero) {
  vastu.fengShui.hero.image = "/images/hero/feng-shui.webp";
}
for (const s of vastu.spaces || []) {
  s.image = `/images/spaces/${s.slug}.webp`;
}
writeJson("data/vastu.json", vastu);

console.log(
  `Assigned images to ${products.length} products, ${packages.length} packages, ${articles.length} articles, navigation, and vastu.`
);
