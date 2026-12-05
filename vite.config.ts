import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const port = Number(process.env.PORT ?? 5174);
const basePath = process.env.BASE_PATH ?? "/";

/** Preserve data-cookieconsent="ignore" on built Vite module entry scripts so Cookiebot auto-blocking does not halt React boot. */
function cookiebotIgnoreEntryPlugin(): Plugin {
  return {
    name: "cookiebot-ignore-entry",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return html.replace(
          /<script type="module"([^>]*\bsrc="[^"]+"[^>]*)><\/script>/g,
          (tag, attrs: string) =>
            attrs.includes("data-cookieconsent=")
              ? tag
              : `<script type="module" data-cookieconsent="ignore"${attrs}></script>`,
        );
      },
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    cookiebotIgnoreEntryPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("lucide-react") || id.includes("@radix-ui")) {
              return "vendor-ui";
            }
            if (id.includes("posthog-js") || id.includes("@supabase")) {
              return "vendor-services";
            }
            if (id.includes("framer-motion") || id.includes("gsap") || id.includes("cobe")) {
              return "vendor-animation";
            }
            if (id.includes("react") || id.includes("wouter") || id.includes("@tanstack")) {
              return "vendor-core";
            }
          }
        },
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
