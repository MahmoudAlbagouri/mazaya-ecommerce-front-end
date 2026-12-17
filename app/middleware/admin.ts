/** Back-office pages (client-rendered) need a signed-in admin. */
export default defineNuxtRouteMiddleware((to) => {
  const { isLoggedIn } = useAuthStore();
  if (to.path === '/admin/login') return isLoggedIn ? navigateTo('/admin') : undefined;
  if (!isLoggedIn) {
    return navigateTo({ path: '/admin/login', query: to.path === '/admin' ? {} : { redirect: to.fullPath } });
  }
});
