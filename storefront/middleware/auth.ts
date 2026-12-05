export default defineNuxtRouteMiddleware((to) => {
  const { isLoggedIn } = useCustomer();
  if (!isLoggedIn.value) {
    return navigateTo({ path: "/account/login", query: { redirect: to.fullPath } });
  }
});
