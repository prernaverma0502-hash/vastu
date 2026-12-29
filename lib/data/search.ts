import type { SearchSuggestion } from "@/lib/types/navigation";
import { getProducts } from "@/lib/data/products";
import { getPackages } from "@/lib/data/packages";
import { packageImage, productImage } from "@/lib/images";

const EXTRA_SUGGESTIONS: SearchSuggestion[] = [
  {
    id: "trad-hindu",
    title: "Hindu Spiritual Collection",
    subtitle: "Idols, Malas, Yantras & Rituals",
    href: "/spiritual/hindu",
    type: "Tradition",
    image: "/images/traditions/hindu.webp",
  },
  {
    id: "trad-islamic",
    title: "Islamic Spiritual Collection",
    subtitle: "Tasbih, Calligraphy & Prayer Mats",
    href: "/spiritual/islamic",
    type: "Tradition",
    image: "/images/traditions/islamic.webp",
  },
  {
    id: "trad-buddhist",
    title: "Buddhist & Tibetan Collection",
    subtitle: "Singing Bowls, Prayer Flags & Mala",
    href: "/spiritual/buddhist",
    type: "Tradition",
    image: "/images/traditions/buddhist.webp",
  },
  {
    id: "guide-kit",
    title: "Personalized Kit Builder",
    subtitle: "5-step guided kit for your goal & tradition",
    href: "/kit-builder",
    type: "Guide",
    image: "/images/hero/kit-builder.webp",
  },
];

export async function searchSuggestions(query: string): Promise<SearchSuggestion[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const [{ data: products }, allPackages] = await Promise.all([
    getProducts({ q, pageSize: 4 }),
    getPackages(),
  ]);

  const productSuggestions: SearchSuggestion[] = products.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.category} · ${p.material}`,
    href: `/product/${p.slug}`,
    type: "Product",
    image: productImage(p, 0).src,
  }));

  const packageSuggestions: SearchSuggestion[] = allPackages
    .filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        pkg.collection.toLowerCase().includes(q) ||
        pkg.shortDesc.toLowerCase().includes(q)
    )
    .slice(0, 2)
    .map((pkg) => ({
      id: pkg.id,
      title: pkg.name,
      subtitle: `${pkg.collection} · ${pkg.itemCount} Items`,
      href: `/packages/${pkg.slug}`,
      type: "Package",
      image: packageImage(pkg, 0).src,
    }));

  const otherMatches = EXTRA_SUGGESTIONS.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
  );

  return [...packageSuggestions, ...productSuggestions, ...otherMatches].slice(0, 6);
}
