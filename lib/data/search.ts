import type { SearchSuggestion } from "@/lib/types/navigation";
import { getProducts } from "@/lib/data/products";

const EXTRA_SUGGESTIONS: SearchSuggestion[] = [
  {
    id: "pkg-home-shanti",
    title: "Home Shanti Package",
    subtitle: "Vastu Home Harmony · Curated Bundle",
    href: "/packages/home-shanti-package",
    type: "Package",
  },
  {
    id: "trad-hindu",
    title: "Hindu Spiritual Collection",
    subtitle: "Idols, Malas, Yantras & Rituals",
    href: "/spiritual/hindu",
    type: "Tradition",
  },
  {
    id: "trad-islamic",
    title: "Islamic Spiritual Collection",
    subtitle: "Tasbih, Calligraphy & Prayer Mats",
    href: "/spiritual/islamic",
    type: "Tradition",
  },
  {
    id: "trad-buddhist",
    title: "Buddhist & Tibetan Collection",
    subtitle: "Singing Bowls, Prayer Flags & Mala",
    href: "/spiritual/buddhist",
    type: "Tradition",
  },
  {
    id: "guide-kit",
    title: "Personalized Kit Builder",
    subtitle: "5-step guided kit for your goal & tradition",
    href: "/kit-builder",
    type: "Guide",
  },
];

export async function searchSuggestions(query: string): Promise<SearchSuggestion[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const { data: products } = await getProducts({ q, pageSize: 4 });
  const productSuggestions: SearchSuggestion[] = products.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.category} · ${p.material}`,
    href: `/product/${p.slug}`,
    type: "Product",
  }));

  const otherMatches = EXTRA_SUGGESTIONS.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
  );

  return [...productSuggestions, ...otherMatches].slice(0, 6);
}
