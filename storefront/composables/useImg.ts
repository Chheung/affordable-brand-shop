export function useImg() {
  const config = useRuntimeConfig();

  function img(url?: string | null, width = 800) {
    if (!url) return "";
    if (url.startsWith("/")) return `${config.public.apiBase}${url}`;
    if (url.includes("images.unsplash.com")) {
      const u = new URL(url);
      const ratio = +(u.searchParams.get("h") || 0) / +(u.searchParams.get("w") || 1);
      u.searchParams.set("w", String(width));
      if (ratio) u.searchParams.set("h", String(Math.round(width * ratio)));
      return u.toString();
    }
    return url;
  }

  return { img };
}
