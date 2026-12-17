<script setup lang="ts">
const auth = useAuthStore();
const route = useRoute();
const { brandName, logo } = useBrand();
const { pulse, start } = useOrdersPulse();
const menuOpen = ref(false);
start();

const links = computed(() => [
  { to: '/admin', icon: 'ph:squares-four-fill', label: 'الرئيسية', exact: true },
  { to: '/admin/orders', icon: 'ph:receipt-fill', label: 'الطلبات', badge: pulse.value?.new },
  { to: '/admin/products', icon: 'ph:package-fill', label: 'المنتجات' },
  { to: '/admin/categories', icon: 'ph:tree-structure-fill', label: 'الأقسام' },
  { to: '/admin/banners', icon: 'ph:image-fill', label: 'البانرات' },
  { to: '/admin/settings', icon: 'ph:gear-fill', label: 'الفرع والإعدادات' },
]);
const isActive = (to: string, exact?: boolean) => (exact ? route.path === to : route.path.startsWith(to));

watch(() => route.fullPath, () => (menuOpen.value = false));

// New orders show in the tab title, so they are seen from any other tab.
useHead(() => ({
  titleTemplate: `${pulse.value?.new ? `(${pulse.value.new}) ` : ''}%s | لوحة ${brandName.value}`,
  htmlAttrs: { lang: 'ar', dir: 'rtl' as const },
}));

async function logout() {
  await auth.logout();
  await navigateTo('/admin/login');
}
</script>

<template>
  <div class="admin" dir="rtl" lang="ar">
    <header class="admin__bar hide-desktop">
      <button type="button" aria-label="القائمة" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><Icon name="ph:list-bold" /></button>
      <img :src="logo" :alt="brandName" width="311" height="260" />
      <NuxtLink to="/admin/orders" aria-label="الطلبات" class="admin__bell">
        <Icon name="ph:receipt-fill" /><span v-if="pulse?.new" class="admin__badge">{{ pulse.new }}</span>
      </NuxtLink>
    </header>

    <aside class="admin__side" :class="{ 'is-open': menuOpen }">
      <NuxtLink to="/admin" class="admin__logo hide-mobile"><img :src="logo" :alt="brandName" width="311" height="260" /></NuxtLink>
      <nav aria-label="لوحة التحكم">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="admin__link" :class="{ 'is-active': isActive(link.to, link.exact) }">
          <Icon :name="link.icon" aria-hidden="true" />{{ link.label }}
          <span v-if="link.badge" class="admin__badge">{{ link.badge }}</span>
        </NuxtLink>
      </nav>
      <div class="admin__foot">
        <a href="/" target="_blank" class="admin__link"><Icon name="ph:storefront" aria-hidden="true" />عرض المتجر</a>
        <button type="button" class="admin__link" @click="logout"><Icon name="ph:sign-out" aria-hidden="true" />تسجيل الخروج</button>
      </div>
    </aside>

    <main id="main" class="admin__main"><slot /></main>
  </div>
</template>

<style scoped>
.admin {
  --header-height: 0px;
  --tabbar-height: 0px;
  min-block-size: 100dvh;
  background: var(--color-surface-muted);
}
.admin__bar {
  position: sticky;
  inset-block-start: 0;
  z-index: var(--z-header);
  display: flex;
  align-items: center;
  justify-content: space-between;
  block-size: 64px;
  padding-inline: var(--space-3);
  background: var(--navy);
  color: var(--yellow);
}
.admin__bar img {
  inline-size: 64px;
}
.admin__bar button,
.admin__bell {
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 3rem;
  block-size: 3rem;
  font-size: 1.6rem;
}
.admin__bell .admin__badge {
  position: absolute;
  inset-block-start: 0.1rem;
  inset-inline-end: 0.1rem;
}
.admin__side {
  background: var(--navy);
  color: #fff;
}
.admin__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  inline-size: 100%;
  min-block-size: 3rem;
  padding-inline: var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--weight-medium);
}
.admin__link > :first-child {
  font-size: 1.35rem;
}
.admin__link:hover {
  background: rgb(255 255 255 / 0.1);
}
.admin__link.is-active {
  background: var(--yellow);
  color: var(--navy);
  font-weight: var(--weight-bold);
}
.admin__badge {
  min-inline-size: 1.5rem;
  margin-inline-start: auto;
  padding-inline: 0.35rem;
  border-radius: var(--radius-full);
  background: var(--yellow);
  color: var(--navy);
  font-size: var(--text-xs);
  font-weight: var(--weight-black);
  line-height: 1.5rem;
  text-align: center;
}
.is-active .admin__badge {
  background: var(--navy);
  color: var(--yellow);
}
.admin__foot {
  margin-block-start: auto;
  padding-block-start: var(--space-3);
  border-block-start: 1px solid rgb(255 255 255 / 0.15);
  color: #c9d1de;
}
.admin__main {
  max-inline-size: 1200px;
  padding: clamp(1rem, 0.5rem + 2vw, 2rem);
}
@media (max-width: 1023.98px) {
  .admin__side {
    position: sticky;
    inset-block-start: 64px;
    z-index: var(--z-header);
    display: none;
    padding: var(--space-3);
  }
  .admin__side.is-open {
    display: block;
  }
}
@media (min-width: 1024px) {
  .admin {
    display: grid;
    grid-template-columns: 15.5rem minmax(0, 1fr);
  }
  .admin__side {
    position: sticky;
    inset-block-start: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    block-size: 100dvh;
    padding: var(--space-4) var(--space-3);
    overflow-y: auto;
  }
  .admin__logo img {
    inline-size: 120px;
    margin-inline: auto;
  }
  .admin__main {
    inline-size: 100%;
  }
}
/* Printing an order slip prints only the slip (see OrderSlip). */
@media print {
  .admin {
    display: none;
  }
}
</style>
