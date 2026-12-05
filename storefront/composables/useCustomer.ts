export function useCustomer() {
  const token = useCookie<string | null>("ab_token", {
    maxAge: 90 * 24 * 60 * 60,
    sameSite: "lax",
  });
  const customer = useState<any>("customer", () => null);
  const isLoggedIn = computed(() => !!token.value);
  const { api } = useApi();

  async function login(email: string, password: string) {
    const res = await api<any>("/customer/auth/login", {
      method: "POST",
      body: { email, password },
    });
    token.value = res.access_token;
    customer.value = res.customer;
  }

  async function register(payload: { name: string; email: string; phone?: string; password: string }) {
    const res = await api<any>("/customer/auth/register", { method: "POST", body: payload });
    token.value = res.access_token;
    customer.value = res.customer;
  }

  async function fetchMe() {
    if (!token.value) return null;
    try {
      customer.value = await api("/customer/auth/me");
    } catch (e: any) {
      if (e.status === 401) {
        token.value = null;
        customer.value = null;
      }
    }
    return customer.value;
  }

  function logout() {
    token.value = null;
    customer.value = null;
  }

  return { token, customer, isLoggedIn, login, register, fetchMe, logout };
}
