export function useCatalogOptions() {
  const { api } = useApi();
  const categories = useState<any[]>("opt_categories", () => []);
  const brands = useState<any[]>("opt_brands", () => []);

  async function load(force = false) {
    if (!force && categories.value.length && brands.value.length) return;
    const [c, b] = await Promise.all([api<any[]>("/admin/categories"), api<any[]>("/admin/brands")]);
    categories.value = c;
    brands.value = b;
  }

  return { categories, brands, load };
}
