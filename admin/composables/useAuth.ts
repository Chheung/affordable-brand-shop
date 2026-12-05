export interface AdminUser {
  id: number;
  username: string;
  name: string | null;
  is_super: boolean;
  is_active: boolean;
  last_login_at: string | null;
}

export function useAuth() {
  const config = useRuntimeConfig();
  const token = useCookie<string | null>("ab_admin_token", {
    maxAge: 30 * 24 * 60 * 60,
    sameSite: "lax",
  });
  const user = useState<AdminUser | null>("admin_user", () => null);
  const isLoggedIn = computed(() => !!token.value);

  async function login(username: string, password: string) {
    const res: any = await $fetch(`${config.public.apiBase}/admin/auth/login`, {
      method: "POST",
      body: { username, password },
    });
    token.value = res.data.access_token;
    await fetchMe();
  }

  async function fetchMe() {
    if (!token.value) return;
    try {
      const res: any = await $fetch(`${config.public.apiBase}/admin/auth/me`, {
        headers: { Authorization: `Bearer ${token.value}` },
      });
      user.value = res.data;
    } catch (e: any) {
      if (e?.response?.status === 401) {
        token.value = null;
        user.value = null;
        navigateTo("/login");
      }
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    navigateTo("/login");
  }

  return { token, user, isLoggedIn, login, fetchMe, logout };
}
