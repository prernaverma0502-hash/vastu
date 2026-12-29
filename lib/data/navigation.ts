import navigationData from "@/data/navigation.json";
import settingsData from "@/data/settings.json";
import type { FooterColumn, NavMenuItem, SiteSettings } from "@/lib/types/navigation";

export interface NavigationPayload {
  mainMenu: NavMenuItem[];
  footerColumns: FooterColumn[];
}

export async function getNavigation(): Promise<NavigationPayload> {
  return navigationData as NavigationPayload;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return settingsData as SiteSettings;
}
