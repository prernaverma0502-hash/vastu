export const TRADITIONS = [
  "HINDU",
  "ISLAMIC",
  "JAIN",
  "SIKH",
  "BUDDHIST",
  "CHRISTIAN",
  "JEWISH",
  "CHINESE",
  "GLOBAL_CULTURAL",
  "VASTU",
  "FENG_SHUI",
  "UNIVERSAL",
] as const;

export type Tradition = (typeof TRADITIONS)[number];

export interface TraditionMeta {
  id: Tradition;
  label: string;
  symbol: string;
}

export const TRADITION_META: Record<Tradition, TraditionMeta> = {
  HINDU: { id: "HINDU", label: "Hindu", symbol: "ॐ" },
  ISLAMIC: { id: "ISLAMIC", label: "Islamic", symbol: "☪" },
  JAIN: { id: "JAIN", label: "Jain", symbol: "☸" },
  SIKH: { id: "SIKH", label: "Sikh", symbol: "☬" },
  BUDDHIST: { id: "BUDDHIST", label: "Buddhist", symbol: "☸" },
  CHRISTIAN: { id: "CHRISTIAN", label: "Christian", symbol: "✝" },
  JEWISH: { id: "JEWISH", label: "Jewish", symbol: "✡" },
  CHINESE: { id: "CHINESE", label: "Chinese", symbol: "☯" },
  GLOBAL_CULTURAL: { id: "GLOBAL_CULTURAL", label: "Global Cultural", symbol: "✦" },
  VASTU: { id: "VASTU", label: "Vastu", symbol: "❖" },
  FENG_SHUI: { id: "FENG_SHUI", label: "Feng Shui", symbol: "☯" },
  UNIVERSAL: { id: "UNIVERSAL", label: "Universal", symbol: "✧" },
};
