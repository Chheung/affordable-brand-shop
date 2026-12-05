export default defineNuxtRouteMiddleware(() => {
  const { isLoggedIn } = useCustomer();
  if (isLoggedIn.value) return navigateTo("/account");
});
