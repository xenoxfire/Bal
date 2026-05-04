import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const isDev = process.env.NODE_ENV !== "production" && process.env.ANDROID_BUILD !== "true";

export default defineConfig({
  base: process.env.ANDROID_BUILD === "true" ? "./" : "/",
  plugins: [
    react(),
    ...(isDev &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer(),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    sourcemap: false,
    minify: "esbuild",
    cssMinify: true,
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/@tanstack") || id.includes("node_modules/wouter")) return "vendor";
          if (id.includes("node_modules/recharts")) return "charts";
          if (id.includes("node_modules/xlsx")) return "sheet-export";
          if (id.includes("node_modules/@radix-ui") || id.includes("node_modules/lucide-react")) return "ui";
          if (id.includes("/client/src/pages/admin/")) return "admin";
        },
      },
    },
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
