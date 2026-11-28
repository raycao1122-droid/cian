import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/cian/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/icon-192.png", "icons/icon-512.png", "sample.csv"],
      manifest: {
        name: "词岸",
        short_name: "词岸",
        description: "编程与 AI 英语单词记忆",
        lang: "zh-CN",
        dir: "ltr",
        start_url: "/cian/",
        scope: "/cian/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#051014",
        theme_color: "#051014",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,wasm,csv,ico}"],
        navigateFallback: "index.html",
        navigateFallbackAllowlist: [/^\/cian\/?/],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      devOptions: { enabled: true },
    }),
  ],
  server: { host: "0.0.0.0", port: 47321, strictPort: true },
  preview: { host: "0.0.0.0", port: 47321, strictPort: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
