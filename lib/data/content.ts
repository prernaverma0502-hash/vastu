export const WELLNESS_TOPICS = [
  { slug: "meditation", name: "Meditation", desc: "Singing bowls, cushions, and calm audio for daily stillness." },
  { slug: "yoga", name: "Yoga & Breathwork", desc: "Grounding props, incense, and mindful movement companions." },
  { slug: "affirmations", name: "Affirmations", desc: "Daily intention decks and positive living prompts." },
  { slug: "journals", name: "Journals & Reflection", desc: "Linen-bound gratitude journals and 90-day trackers." },
  { slug: "sleep", name: "Sleep & Evening Calm", desc: "Soft quartz, cedarwood, and screen-free wind-down rituals." },
  { slug: "mindfulness", name: "Mindfulness", desc: "Simple 5-minute anchors for busy workdays." },
  { slug: "space-cleansing", name: "Space Cleansing", desc: "Pure camphor, sandalwood, and selenite plates for fresh spaces." },
];

export const CORPORATE_TYPES = [
  { slug: "gifting", name: "Corporate Gifting", desc: "Respectful, universal & tradition-safe hampers for teams and clients." },
  { slug: "employee-welcome", name: "Employee Welcome Kits", desc: "Calm desk essentials—pyrite, journals, and brass accents." },
  { slug: "hotel", name: "Hotels & Hospitality", desc: "Serene lobby, suite, and spa fragrance & decor programs." },
  { slug: "wedding", name: "Wedding Return Gifts", desc: "Custom-boxed keepsakes crafted for memorable celebrations." },
  { slug: "real-estate", name: "Real Estate & Builders", desc: "Housewarming Vastu & blessing boxes for new homeowners." },
  { slug: "yoga", name: "Yoga & Retreat Studios", desc: "Bulk singing bowls, incense, and reflection journals." },
  { slug: "wholesale", name: "Wholesale & Retail", desc: "Partner pricing for boutiques and wellness stores worldwide." },
];

export const POLICY_PAGES: Record<string, { title: string; sections: Array<{ heading: string; body: string }> }> = {
  shipping: {
    title: "Shipping Policy",
    sections: [
      {
        heading: "Domestic & International Dispatch (Draft — to be reviewed by legal counsel)",
        body: "Orders are processed within 24–48 business hours. India orders qualify for complimentary standard shipping above ₹1,499 (₹99 flat below threshold) and typically arrive in 3–5 business days.",
      },
      {
        heading: "International Customs & Duties",
        body: "International shipments are dispatched via DHL/Aramex. Local import duties or taxes, if applicable in the destination country, are borne by the recipient.",
      },
    ],
  },
  returns: {
    title: "Returns & Refunds Policy",
    sections: [
      {
        heading: "7-Day Return Window (Draft — to be reviewed by legal counsel)",
        body: "Unused physical items in original packaging may be returned within 7 days of delivery. Damaged-in-transit items are replaced free of charge upon photo verification.",
      },
      {
        heading: "Non-Returnable Items",
        body: "Digital downloads, completed consultations, and personalized gift messages are non-refundable once delivered or accessed.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information We Collect (Draft — to be reviewed by legal counsel)",
        body: "In this frontend-only demo, your cart, wishlist, saved kits, addresses, and demo orders are stored locally in your browser's localStorage and are never transmitted to an external server.",
      },
      {
        heading: "Cookies & Preferences",
        body: "We use essential storage for currency selection and session state. Optional analytics cookies are controlled via the Cookie Preferences banner.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      {
        heading: "Use of Platform (Draft — to be reviewed by legal counsel)",
        body: "By browsing Soul & Harmony, you agree to use this platform respectfully. All product descriptions, Vastu guides, and cultural notes are informational.",
      },
      {
        heading: "Cultural & Symbolic Disclaimer",
        body: "All products and consultations are symbolic & cultural. Results are not guaranteed, and they do not substitute for medical, legal, or financial advice.",
      },
    ],
  },
  disclaimer: {
    title: "Cultural & Symbolic Disclaimer",
    sections: [
      {
        heading: "No Guaranteed Outcomes (Draft — to be reviewed by legal counsel)",
        body: "Soul & Harmony offers culturally respectful decor, wellness, and spiritual lifestyle items. Every item is symbolic and cultural; results are not guaranteed.",
      },
    ],
  },
};
