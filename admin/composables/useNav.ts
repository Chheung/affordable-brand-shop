export function usePendingCount() {
  return useState<number>("pending_count", () => 0);
}

export async function refreshPendingCount() {
  const { api } = useApi();
  const count = usePendingCount();
  try {
    const res = await api<any>("/admin/orders", { query: { limit: 1, status: "pending" }, silent: true });
    count.value = res.status_counts?.pending || 0;
  } catch {
    /* ignore */
  }
}
