import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: false },
  ssr: false,
  css: ["~/assets/css/main.css"],
  modules: ["@nuxtjs/google-fonts", "@nuxt/icon"],
  vite: { plugins: [tailwindcss()] },
  googleFonts: {
    families: {
      "Bricolage Grotesque": { wght: [600, 700, 800] },
      Inter: { wght: [400, 500, 600, 700] },
    },
    display: "swap",
    preconnect: true,
    download: true,
  },
  icon: {
    serverBundle: "local",
    clientBundle: { scan: true },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:4000",
    },
  },
  app: {
    head: {
      title: "Admin · Affordable Brands",
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#111111" },
        { name: "robots", content: "noindex, nofollow" },
      ],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
});
