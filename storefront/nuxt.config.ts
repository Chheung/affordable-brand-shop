import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  modules: ["@nuxtjs/google-fonts", "@nuxt/icon"],
  vite: { plugins: [tailwindcss()] },
  googleFonts: {
    families: {
      "Bricolage Grotesque": { wght: [500, 600, 700, 800] },
      Inter: { wght: [400, 500, 600, 700] },
    },
    display: "swap",
    preconnect: true,
    download: true,
  },
  icon: {
    mode: "svg",
    class: "shrink-0",
    serverBundle: { collections: ["lucide"] },
  },
  routeRules: {
    "/cart": { ssr: false },
    "/checkout": { ssr: false },
    "/order/**": { ssr: false },
    "/account/**": { ssr: false },
    "/search": { ssr: false },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:4000",
      siteName: "Affordable Brands",
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      titleTemplate: "%s · Affordable Brands",
      title: "Real brands. Fair prices.",
      meta: [
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "theme-color", content: "#F5F2EC" },
        {
          name: "description",
          content:
            "Affordable Brands — real brands at fair prices. Tees, denim, sneakers, bags and more with cash on delivery and easy returns.",
        },
        { property: "og:site_name", content: "Affordable Brands" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "apple-touch-icon", href: "/favicon.svg" },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
  },
});
