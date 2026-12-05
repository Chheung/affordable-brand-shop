export default defineNuxtRouteMiddleware(async (to) => {
  const { isLoggedIn, user, fetchMe } = useAuth();
  if (to.path !== "/login" && !isLoggedIn.value) return navigateTo("/login");
  if (to.path === "/login" && isLoggedIn.value) return navigateTo("/");

  if (isLoggedIn.value && !user.value) await fetchMe();
  if (to.path === "/staff" && user.value && !user.value.is_super) return navigateTo("/");
});
