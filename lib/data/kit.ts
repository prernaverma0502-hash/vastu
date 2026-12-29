import kitRulesData from "@/data/kitRules.json";
import productsData from "@/data/products.json";
import { isTraditionCompatible, validateItemSet } from "@/lib/rules/tradition";
import type { ProductSummary } from "@/lib/types/catalog";
import type {
  GeneratedKit,
  KitAnswers,
  KitItem,
  KitRole,
  KitRule,
} from "@/lib/types/kit";

function inferRole(product: ProductSummary, rules: KitRule[]): KitRole {
  const matched = rules.find((r) => r.productId === product.id);
  if (matched) return matched.role;
  if (product.categorySlug === "books") return "GUIDE";
  if (
    product.categorySlug === "incense" ||
    product.categorySlug === "prayer-accessories"
  ) {
    return "SUPPORT";
  }
  return "CORE";
}

function toKitItem(product: ProductSummary, role: KitRole): KitItem {
  const direction =
    product.tradition === "VASTU"
      ? "North-East or Entrance"
      : product.tradition === "FENG_SHUI"
        ? "East or Main Threshold"
        : "Clean Living / Study Space";

  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    tradition: product.tradition,
    role,
    pricePaise: product.pricePaise,
    meaning: product.shortDesc,
    placementGuide: `Recommended: ${direction}`,
    image: product.images[0]?.url ?? "/placeholders/featured-vastu.svg",
  };
}

export async function generateKit(answers: KitAnswers): Promise<GeneratedKit> {
  const rules = kitRulesData as KitRule[];
  const allProducts = (productsData as ProductSummary[]).filter(
    (p) => p.inStock && isTraditionCompatible(answers.tradition, p.tradition)
  );
  const byId = new Map(allProducts.map((p) => [p.id, p]));

  // Score products by rule match, goal match, and tradition specificity
  const matchingRules = rules
    .filter(
      (r) =>
        (r.goal === answers.goal || r.goal === "*") &&
        isTraditionCompatible(answers.tradition, r.tradition)
    )
    .sort((a, b) => {
      const aExact = a.tradition === answers.tradition ? 0 : 1;
      const bExact = b.tradition === answers.tradition ? 0 : 1;
      return aExact - bExact || a.priority - b.priority;
    });

  const picked: KitItem[] = [];
  const usedIds = new Set<string>();

  const tryPick = (product: ProductSummary | undefined, role: KitRole): boolean => {
    if (!product || usedIds.has(product.id)) return false;
    const currentTotal = picked.reduce((s, i) => s + i.pricePaise, 0);
    if (currentTotal + product.pricePaise > answers.budgetMaxPaise) return false;
    const check = validateItemSet([
      answers.tradition,
      ...picked.map((i) => i.tradition),
      product.tradition,
    ]);
    if (!check.valid) return false;
    usedIds.add(product.id);
    picked.push(toKitItem(product, role));
    return true;
  };

  // 1. Pick 1-2 CORE from rules (prefer affordable first if budget is tight)
  const coreCandidates = matchingRules
    .filter((r) => r.role === "CORE")
    .map((r) => byId.get(r.productId))
    .filter((p): p is ProductSummary => Boolean(p));

  for (const p of coreCandidates) {
    if (picked.filter((i) => i.role === "CORE").length >= 2) break;
    tryPick(p, "CORE");
  }

  // 2. Pick 1 GUIDE (prefer journal/tracker for 21/30 days)
  const guideCandidates = matchingRules
    .filter((r) => r.role === "GUIDE")
    .map((r) => byId.get(r.productId))
    .filter((p): p is ProductSummary => Boolean(p));

  if (answers.durationDays === 21 || answers.durationDays === 30) {
    // Prefer journal or affirmation cards or habit tracker
    guideCandidates.sort((a, b) => a.pricePaise - b.pricePaise);
  }
  for (const p of guideCandidates) {
    if (picked.some((i) => i.role === "GUIDE")) break;
    tryPick(p, "GUIDE");
  }

  // 3. Pick 1-3 SUPPORT from rules
  const supportCandidates = matchingRules
    .filter((r) => r.role === "SUPPORT")
    .map((r) => byId.get(r.productId))
    .filter((p): p is ProductSummary => Boolean(p));

  for (const p of supportCandidates) {
    if (picked.length >= 5) break;
    tryPick(p, "SUPPORT");
  }

  // 4. Fill to at least 3 items (and up to 5-7 if budget comfortably allows) using cheapest compatible items
  const fallbackPool = allProducts
    .slice()
    .sort((a, b) => {
      const aGoal = a.goals.includes(answers.goal) ? 0 : 1;
      const bGoal = b.goals.includes(answers.goal) ? 0 : 1;
      return a.pricePaise - b.pricePaise || aGoal - bGoal;
    });

  for (const p of fallbackPool) {
    if (picked.length >= 3) break;
    tryPick(p, inferRole(p, rules));
  }

  // If still under 3 items because an expensive CORE item took the budget, rebuild with cheapest compatible items
  if (picked.length < 3) {
    picked.length = 0;
    usedIds.clear();
    const cheapestFirst = allProducts
      .slice()
      .sort((a, b) => a.pricePaise - b.pricePaise);
    for (const p of cheapestFirst) {
      if (picked.length >= 3) break;
      tryPick(p, inferRole(p, rules));
    }
  }

  // Optionally enrich up to 5 items when budget has room
  for (const p of fallbackPool) {
    if (picked.length >= 5) break;
    tryPick(p, inferRole(p, rules));
  }

  const totalPaise = picked.reduce((s, i) => s + i.pricePaise, 0);

  const subscriptionUpsell =
    answers.durationDays === 90 || answers.durationDays === 365
      ? {
          planName:
            answers.durationDays === 365
              ? "Premium Journey Subscription"
              : "Positive Living Subscription",
          reason: `Recommended for ${answers.durationDays}-day consistency with monthly refills & guided check-ins.`,
        }
      : undefined;

  return {
    id: `kit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    answers,
    items: picked.slice(0, 7),
    totalPaise,
    subscriptionUpsell,
  };
}

export async function swapOptions(
  kit: GeneratedKit,
  itemId: string
): Promise<KitItem[]> {
  const target = kit.items.find((i) => i.productId === itemId);
  if (!target) return [];

  const otherItems = kit.items.filter((i) => i.productId !== itemId);
  const usedIds = new Set(kit.items.map((i) => i.productId));
  const remainingBudget =
    kit.answers.budgetMaxPaise -
    otherItems.reduce((s, i) => s + i.pricePaise, 0);

  const rules = kitRulesData as KitRule[];
  const allProducts = (productsData as ProductSummary[]).filter(
    (p) => p.inStock && !usedIds.has(p.id) && p.pricePaise <= remainingBudget
  );

  const candidates = allProducts.filter((p) => {
    const role = inferRole(p, rules);
    if (role !== target.role) return false;
    return validateItemSet([
      kit.answers.tradition,
      ...otherItems.map((i) => i.tradition),
      p.tradition,
    ]).valid;
  });

  // If fewer than 2 same-role candidates, allow compatible alternatives within budget
  const finalPool =
    candidates.length > 0
      ? candidates
      : allProducts.filter(
          (p) =>
            validateItemSet([
              kit.answers.tradition,
              ...otherItems.map((i) => i.tradition),
              p.tradition,
            ]).valid
        );

  return finalPool.slice(0, 5).map((p) => toKitItem(p, target.role));
}
