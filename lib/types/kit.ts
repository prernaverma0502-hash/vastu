import type { Tradition } from "@/lib/types/tradition";

export type KitRole = "CORE" | "SUPPORT" | "GUIDE";
export type KitDurationDays = 7 | 21 | 30 | 90 | 365;
export type KitRecipient = "myself" | "home" | "office" | "gift";

export interface KitAnswers {
  goal: string;
  tradition: Tradition;
  budgetMaxPaise: number;
  durationDays: KitDurationDays;
  recipient: KitRecipient;
  recipientName: string;
}

export interface KitRule {
  id: string;
  goal: string;
  tradition: Tradition;
  role: KitRole;
  productId: string;
  priority: number;
}

export interface KitItem {
  productId: string;
  slug: string;
  name: string;
  tradition: Tradition;
  role: KitRole;
  pricePaise: number;
  meaning: string;
  placementGuide: string;
  image: string;
}

export interface GeneratedKit {
  id: string;
  createdAt: string;
  answers: KitAnswers;
  items: KitItem[];
  totalPaise: number;
  subscriptionUpsell?: {
    planName: string;
    reason: string;
  };
}
