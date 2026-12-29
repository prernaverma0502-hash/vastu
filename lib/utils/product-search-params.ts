import type { ProductFilterParams, ProductSortOption } from "@/lib/data/products";
import { TRADITIONS, type Tradition } from "@/lib/types/tradition";

const VALID_SORTS: ProductSortOption[] = [
  "popular",
  "newest",
  "price-asc",
  "price-desc",
  "rating",
];

function firstStr(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

function parsePositiveInt(val: string | undefined): number | undefined {
  if (!val) return undefined;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : undefined;
}

export function parseProductSearchParams(
  raw: Record<string, string | string[] | undefined>
): ProductFilterParams {
  const q = firstStr(raw.q)?.trim() || undefined;
  const rawTradition = firstStr(raw.tradition);
  const tradition =
    rawTradition && TRADITIONS.includes(rawTradition as Tradition)
      ? (rawTradition as Tradition)
      : undefined;

  const category = firstStr(raw.category)?.trim() || undefined;
  const goal = firstStr(raw.goal) || undefined;
  const space = firstStr(raw.space) || undefined;
  const material = firstStr(raw.material) || undefined;
  const inStock = firstStr(raw.inStock) === "true" ? true : undefined;

  const minPrice = parsePositiveInt(firstStr(raw.minPrice));
  const maxPrice = parsePositiveInt(firstStr(raw.maxPrice));

  const rawRating = firstStr(raw.rating);
  const parsedRating = rawRating ? Number(rawRating) : undefined;
  const minRating =
    parsedRating !== undefined && Number.isFinite(parsedRating) && parsedRating > 0
      ? parsedRating
      : undefined;

  const rawSort = firstStr(raw.sort) as ProductSortOption | undefined;
  const sort = rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "popular";

  const page = Math.max(1, parsePositiveInt(firstStr(raw.page)) ?? 1);

  return {
    q,
    category,
    tradition,
    goal,
    space,
    minPrice,
    maxPrice,
    material,
    inStock,
    minRating,
    sort,
    page,
  };
}

export function buildProductFilterUrl(
  basePath: string,
  params: ProductFilterParams
): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.tradition) sp.set("tradition", params.tradition);
  if (params.goal) sp.set("goal", params.goal);
  if (params.space) sp.set("space", params.space);
  if (params.minPrice !== undefined && params.minPrice > 0) {
    sp.set("minPrice", String(params.minPrice));
  }
  if (params.maxPrice !== undefined) {
    sp.set("maxPrice", String(params.maxPrice));
  }
  if (params.material) sp.set("material", params.material);
  if (params.inStock) sp.set("inStock", "true");
  if (params.minRating !== undefined) sp.set("rating", String(params.minRating));
  if (params.sort && params.sort !== "popular") sp.set("sort", params.sort);
  if (params.page && params.page > 1) sp.set("page", String(params.page));

  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
