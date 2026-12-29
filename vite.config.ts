import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

const root = path.resolve(__dirname);
const shim = (f: string) => path.join(root, "src/shims", f);

// The pages and components were written for Next.js. These aliases swap the few Next.js
// modules they use for small React Router based versions (see src/shims).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^next\/link$/, replacement: shim("link.tsx") },
      { find: /^next\/navigation$/, replacement: shim("navigation.ts") },
      { find: /^next\/image$/, replacement: shim("image.tsx") },
      { find: /^next\/dynamic$/, replacement: shim("dynamic.tsx") },
      { find: /^next$/, replacement: shim("next.ts") },
      { find: /^@\//, replacement: root + "/" },
    ],
  },
  define: {
    "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(
      process.env.VITE_SITE_URL ?? "https://soulandharmony.com"
    ),
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          radix: [
            "@radix-ui/react-accordion",
            "@radix-ui/react-checkbox",
            "@radix-ui/react-dialog",
            "@radix-ui/react-label",
            "@radix-ui/react-select",
            "@radix-ui/react-slider",
            "@radix-ui/react-slot",
            "@radix-ui/react-tabs",
          ],
          ui: [
            "sonner",
            "zustand",
            "tailwind-merge",
            "clsx",
            "class-variance-authority",
            "lucide-react",
          ],
        },
      },
    },
  },
  // Scan every page up front so dev never re-bundles dependencies mid-session
  // (that caused a blank page with "504 Outdated Optimize Dep").
  optimizeDeps: {
    entries: ["index.html", "app/**/page.tsx", "src/**/*.tsx"],
  },
  server: { port: 5173 },
});
