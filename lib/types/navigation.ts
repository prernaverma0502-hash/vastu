export interface NavLink {
  label: string;
  href: string;
  image?: string;
  imageAlt?: string;
}

export interface NavColumn {
  heading: string;
  links: NavLink[];
}

export interface NavFeaturedCard {
  title: string;
  subtitle: string;
  href: string;
  image: string;
  imageAlt: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  columns?: NavColumn[];
  featured?: NavFeaturedCard;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface SiteSettings {
  promoText: string;
  whatsappUrl: string;
  supportEmail: string;
  disclaimer: string;
  copyright: string;
}

export interface SearchSuggestion {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  type: "Product" | "Package" | "Tradition" | "Guide";
  image?: string;
}
