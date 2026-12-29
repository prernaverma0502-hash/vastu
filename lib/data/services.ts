import consultationsData from "@/data/consultations.json";
import digitalData from "@/data/digital.json";
import subscriptionsData from "@/data/subscriptions.json";
import type { Tradition } from "@/lib/types/tradition";

export interface ConsultationService {
  slug: string;
  name: string;
  durationMin: number;
  pricePaise: number;
  mode: string;
  shortDesc: string;
  whatYouGet: string[];
}

export interface Consultant {
  id: string;
  name: string;
  role: string;
  expertise: string[];
  languages: string[];
  experience: string;
  rating: number;
}

export interface DigitalProduct {
  slug: string;
  id: string;
  name: string;
  format: string;
  sizeLabel: string;
  tradition: Tradition;
  pricePaise: number;
  compareAtPaise?: number;
  shortDesc: string;
  samplePreview: string[];
}

export interface SubscriptionPlan {
  slug: string;
  name: string;
  tagline: string;
  monthlyPaise: number;
  badge: string;
  itemsPerBox: string;
  crystalsIncluded: boolean;
  digitalIncluded: boolean;
  consultDiscount: string;
  benefits: string[];
}

export async function getConsultationServices(): Promise<ConsultationService[]> {
  return consultationsData.services as ConsultationService[];
}

export async function getConsultationServiceBySlug(
  slug: string
): Promise<ConsultationService | null> {
  const all = await getConsultationServices();
  return all.find((s) => s.slug === slug) ?? null;
}

export async function getConsultantsForService(slug: string): Promise<Consultant[]> {
  const all = consultationsData.consultants as Consultant[];
  const matched = all.filter((c) => c.expertise.includes(slug));
  return matched.length > 0 ? matched : all;
}

export async function getDigitalProducts(): Promise<DigitalProduct[]> {
  return digitalData as DigitalProduct[];
}

export async function getDigitalProductBySlug(
  slug: string
): Promise<DigitalProduct | null> {
  const all = await getDigitalProducts();
  return all.find((d) => d.slug === slug) ?? null;
}

export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  return subscriptionsData as SubscriptionPlan[];
}
