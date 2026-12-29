import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "./index.html",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1320px",
      },
    },
    extend: {
      colors: {
        // brand-green now means "primary (rose-wine)" and brand-gold means "accent (gold)".
        brand: {
          green: "rgb(var(--brand-primary) / <alpha-value>)",
          "green-dark": "rgb(var(--brand-primary-dark) / <alpha-value>)",
          "green-light": "rgb(var(--brand-primary-light) / <alpha-value>)",
          ivory: "rgb(var(--brand-ivory) / <alpha-value>)",
          gold: "rgb(var(--brand-accent) / <alpha-value>)",
          "gold-light": "rgb(var(--brand-accent-light) / <alpha-value>)",
          "gold-dark": "rgb(var(--brand-accent-dark) / <alpha-value>)",
          bg: "rgb(var(--brand-bg) / <alpha-value>)",
          surface: "rgb(var(--brand-surface) / <alpha-value>)",
          mint: "rgb(var(--brand-mint) / <alpha-value>)",
          "mint-dark": "rgb(var(--brand-mint-dark) / <alpha-value>)",
          "on-mint": "rgb(var(--brand-on-mint) / <alpha-value>)",
          cream: "rgb(var(--brand-cream) / <alpha-value>)",
          text: "rgb(var(--brand-text) / <alpha-value>)",
          muted: "rgb(var(--brand-muted) / <alpha-value>)",
          border: "rgb(var(--brand-border) / <alpha-value>)",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        card: "12px",
        pill: "999px",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(68 5 21 / 0.05), 0 6px 20px -6px rgb(91 11 31 / 0.11)",
        "soft-lg":
          "0 4px 12px -2px rgb(68 5 21 / 0.08), 0 18px 40px -12px rgb(91 11 31 / 0.18)",
        "warm-hover":
          "0 6px 16px -4px rgb(168 118 18 / 0.14), 0 20px 42px -12px rgb(91 11 31 / 0.20)",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
