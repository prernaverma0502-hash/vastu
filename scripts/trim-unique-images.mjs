/**
 * Trims the mock catalogue so that NO image is shown for more than one product or package.
 *
 * Why: we only have ~61 product photos and 10 collection photos (public/images). Showing the
 * same photo on many cards looks broken, so the storefront keeps one product per product photo
 * and one package per collection photo. Add products back when real photos exist.
 *
 * Run order (see package.json "data:build"):
 *   generate-catalogue-data.mjs → assign-images.mjs → trim-unique-images.mjs
 * For the full 388/117 catalogue without trimming, run "data:build:full".
 *
 * Safe to re-run: running it on already-trimmed data changes nothing.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8"));
const write = (f, d) =>
  fs.writeFileSync(path.join(ROOT, "data", f), JSON.stringify(d, null, 2) + "\n", "utf8");

// ── Tradition rule (mirror of lib/rules/tradition.ts) ──────────────────────────
const PAIRS = new Set(["HINDU:VASTU", "VASTU:HINDU", "CHINESE:FENG_SHUI", "FENG_SHUI:CHINESE"]);
function validSet(traditions) {
  const d = [...new Set(traditions.filter((t) => t !== "UNIVERSAL"))];
  return d.length <= 1 || (d.length === 2 && PAIRS.has(`${d[0]}:${d[1]}`));
}

const products = read("products.json");
const packages = read("packages.json");
const byId = new Map(products.map((p) => [p.id, p]));
const imgOf = (p) => p.images?.[0]?.url ?? `none:${p.id}`;

// How often each product is used in packages (popularity signal).
const usage = new Map();
for (const pkg of packages) {
  for (const id of [...pkg.productIds, ...(pkg.alternativeGroup?.optionProductIds ?? [])]) {
    usage.set(id, (usage.get(id) ?? 0) + 1);
  }
}
const productScore = (p) =>
  (p.draft ? 0 : 1000) + (usage.get(p.id) ?? 0) * 10 + (p.isBestseller ? 5 : 0) + (p.rating ?? 0);

// ── 1. Choose one package per collection, claiming product photos as we go ─────
const claimed = new Map(); // image url -> product id
const keepIds = new Set();

function keepable(ids) {
  const seen = new Set();
  const out = [];
  for (const id of ids) {
    const p = byId.get(id);
    if (!p) continue;
    const img = imgOf(p);
    const owner = claimed.get(img);
    if ((owner && owner !== id) || seen.has(img)) continue;
    seen.add(img);
    out.push(id);
  }
  return out;
}
function claim(ids) {
  for (const id of ids) {
    claimed.set(imgOf(byId.get(id)), id);
    keepIds.add(id);
  }
}

const FORCED = { "vastu-home-harmony": "home-shanti-package" };
const collections = [...new Set(packages.map((p) => p.collectionSlug))];
collections.sort((a, b) => (FORCED[b] ? 1 : 0) - (FORCED[a] ? 1 : 0));

const chosen = [];
for (const col of collections) {
  const candidates = packages.filter((p) => p.collectionSlug === col);
  let best = null;
  let bestScore = -1;
  for (const pkg of candidates) {
    if (FORCED[col] && pkg.slug !== FORCED[col]) continue;
    const base = keepable(pkg.productIds);
    const opts = keepable((pkg.alternativeGroup?.optionProductIds ?? []).filter((id) => !base.includes(id)));
    const score = base.length * 10 + opts.length * 3 + (pkg.isBestseller ? 2 : 0) - pkg.number / 1000;
    if (score > bestScore) {
      bestScore = score;
      best = pkg;
    }
  }
  if (!best) continue;
  const base = keepable(best.productIds);
  claim(base);
  const opts = keepable((best.alternativeGroup?.optionProductIds ?? []).filter((id) => !base.includes(id)));
  claim(opts);
  chosen.push(best);
}

// ── 2. Fill every remaining product photo with its best product ────────────────
const groups = new Map();
for (const p of products) {
  const img = imgOf(p);
  if (claimed.has(img)) continue;
  const cur = groups.get(img);
  if (!cur || productScore(p) > productScore(cur)) groups.set(img, p);
}
for (const [img, p] of groups) {
  claimed.set(img, p.id);
  keepIds.add(p.id);
}

const keptProducts = products
  .filter((p) => keepIds.has(p.id))
  .map((p) => ({ ...p, images: p.images.slice(0, 1) })); // one photo per product: no repeats in galleries/hover
const keptById = new Map(keptProducts.map((p) => [p.id, p]));

// ── 3. Rebuild the chosen packages from kept products ──────────────────────────
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const keptPackages = chosen
  .sort((a, b) => a.number - b.number)
  .map((pkg) => {
    const target = Math.max(3, Math.min(pkg.productIds.length, 6));
    let ids = pkg.productIds.filter((id) => keptById.has(id));
    let options = (pkg.alternativeGroup?.optionProductIds ?? []).filter((id) => keptById.has(id) && !ids.includes(id));

    const tradOf = (id) => keptById.get(id).tradition;
    const allTrads = () => [...ids, ...options].map(tradOf);
    const fillers = keptProducts
      .filter((p) => !ids.includes(p.id) && !options.includes(p.id))
      .filter((p) => p.tradition === pkg.tradition || p.tradition === "UNIVERSAL")
      .map((p) => ({
        p,
        s:
          (p.goals ?? []).filter((g) => (pkg.goals ?? []).includes(g)).length * 10 +
          (p.tradition === pkg.tradition ? 5 : 0) +
          productScore(p) / 10000,
      }))
      .sort((a, b) => b.s - a.s);
    for (const { p } of fillers) {
      if (ids.length >= target) break;
      if (validSet([...allTrads(), p.tradition])) ids.push(p.id);
    }
    // Every option must be valid together with the base items.
    options = options.filter((id) => validSet([...ids.map(tradOf), tradOf(id)]));

    const alternativeGroup =
      pkg.alternativeGroup && options.length >= 2
        ? { ...pkg.alternativeGroup, optionProductIds: options }
        : undefined;
    const count = ids.length + (alternativeGroup ? 1 : 0);
    const priced = [...ids, ...(alternativeGroup ? [options[0]] : [])].map((id) => keptById.get(id));
    const worth = priced.reduce((s, p) => s + p.pricePaise, 0);
    const pricePaise = Math.max(49900, Math.round((worth * 0.8) / 10000) * 10000 - 100);
    const names = priced.slice(0, 3).map((p) => lower(p.name));
    const shortDesc = `${count} curated pieces, including ${names.slice(0, -1).join(", ")} and ${names.at(-1)}, packed in a premium gift box.`;

    const image = pkg.image;
    const out = {
      ...pkg,
      itemCount: count,
      pricePaise: Math.min(pricePaise, worth),
      compareAtPaise: worth,
      shortDesc,
      productIds: ids,
      image,
      images: [image], // collection photo only: box photos would repeat on every package page
    };
    if (alternativeGroup) out.alternativeGroup = alternativeGroup;
    else delete out.alternativeGroup;
    return out;
  });
const keptPkgNumbers = new Set(keptPackages.map((p) => p.number));
const keptSlugs = new Set(keptProducts.map((p) => p.slug));

// ── 4. Kit rules, articles, Vastu content: drop references to removed items ────
const kitRules = read("kitRules.json").filter((r) => keptById.has(r.productId));

const articles = read("articles.json").map((a) => {
  let rel = (a.relatedProductSlugs ?? []).filter((s) => keptSlugs.has(s));
  if (rel.length < 2) {
    const extra = keptProducts
      .filter((p) => !rel.includes(p.slug) && p.tradition === "UNIVERSAL")
      .sort((x, y) => productScore(y) - productScore(x))
      .slice(0, 3 - rel.length)
      .map((p) => p.slug);
    rel = [...rel, ...extra];
  }
  return { ...a, relatedProductSlugs: rel };
});

const vastu = read("vastu.json");
const pickPkgs = (nums, fallbackTraditions, n = 3) => {
  const kept = (nums ?? []).filter((x) => keptPkgNumbers.has(x));
  if (kept.length) return kept;
  return keptPackages.filter((p) => fallbackTraditions.includes(p.tradition)).slice(0, n).map((p) => p.number);
};
vastu.vastuFeaturedPackageNumbers = pickPkgs(vastu.vastuFeaturedPackageNumbers, ["VASTU", "UNIVERSAL"], 6);
for (const s of vastu.spaces) s.packageNumbers = pickPkgs(s.packageNumbers, ["VASTU", "UNIVERSAL"]);
vastu.fengShui.packageNumbers = pickPkgs(vastu.fengShui.packageNumbers, ["FENG_SHUI", "CHINESE", "UNIVERSAL"]);
for (const d of vastu.directions) {
  let slugs = (d.productSlugs ?? []).filter((s) => keptSlugs.has(s));
  if (slugs.length < 3) {
    const extra = keptProducts
      .filter((p) => !slugs.includes(p.slug) && ["VASTU", "UNIVERSAL", "FENG_SHUI"].includes(p.tradition))
      .filter((p) => String(p.placementDirection ?? "").toUpperCase().split(/[^A-Z]+/).includes(d.id))
      .slice(0, 4 - slugs.length)
      .map((p) => p.slug);
    slugs = [...slugs, ...extra];
  }
  if (slugs.length < 3) {
    // Too few products is tagged for this direction any more: suggest general Vastu pieces.
    const general = keptProducts
      .filter((p) => !slugs.includes(p.slug) && ["VASTU", "UNIVERSAL"].includes(p.tradition))
      .filter((p) => p.categorySlug === "vastu-products" || p.categorySlug === "crystals")
      .slice(0, 3 - slugs.length)
      .map((p) => p.slug);
    slugs = [...slugs, ...general];
  }
  d.productSlugs = slugs;
}

// ── 5. Write + report ─────────────────────────────────────────────────────────
write("products.json", keptProducts);
write("packages.json", keptPackages);
write("kitRules.json", kitRules);
write("articles.json", articles);
write("vastu.json", vastu);

const dupes = (urls) => urls.length - new Set(urls).size;
console.log(
  `Kept ${keptProducts.length}/${products.length} products, ${keptPackages.length}/${packages.length} packages, ${kitRules.length} kit rules.`
);
console.log(
  `Duplicate product photos: ${dupes(keptProducts.map(imgOf))}, duplicate package photos: ${dupes(keptPackages.map((p) => p.image.url))}`
);
for (const p of keptPackages) {
  console.log(`  #${p.number} ${p.slug} [${p.tradition}] items=${p.productIds.length}${p.alternativeGroup ? " +option" : ""}`);
}
for (const d of vastu.directions) console.log(`  direction ${d.id}: ${d.productSlugs.length} products`);
