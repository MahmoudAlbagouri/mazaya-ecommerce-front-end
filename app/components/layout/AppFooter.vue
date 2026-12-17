<script setup lang="ts">
const { t } = useI18n();
const { brandName, tagline, logo } = useBrand();
const branch = useBranch();
const categories = useCategories();
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <RoofDivider outline="var(--yellow)" />
    <div class="footer__body">
      <div class="container footer__grid">
        <section class="footer__brand">
          <img :src="logo" :alt="brandName" width="311" height="260" loading="lazy" />
          <p>{{ tagline }}</p>
          <ul v-if="branch.social.length" class="footer__social">
            <li v-for="item in branch.social" :key="item.name">
              <a :href="item.url" target="_blank" rel="noopener noreferrer" :aria-label="item.name"><Icon :name="item.icon" /></a>
            </li>
          </ul>
        </section>

        <nav :aria-label="t('footer.shop')">
          <h2>{{ t('footer.shop') }}</h2>
          <ul>
            <li v-for="category in categories" :key="category.id">
              <NuxtLink :to="`/category/${category.slug}`">{{ category.name }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <nav :aria-label="t('footer.help')">
          <h2>{{ t('footer.help') }}</h2>
          <ul>
            <li><NuxtLink to="/track">{{ t('nav.track') }}</NuxtLink></li>
            <li><NuxtLink to="/branch">{{ t('nav.branch') }}</NuxtLink></li>
            <li><NuxtLink to="/terms">{{ t('nav.terms') }}</NuxtLink></li>
            <li><NuxtLink to="/privacy">{{ t('nav.privacy') }}</NuxtLink></li>
          </ul>
        </nav>

        <section>
          <h2>{{ t('footer.contact') }}</h2>
          <BranchDetails compact />
        </section>
      </div>

      <div class="container footer__bottom">
        <p>{{ t('footer.prices') }}</p>
        <p v-if="branch.commercialRegister || branch.vatNumber" class="meta-list">
          <span v-if="branch.commercialRegister">{{ t('footer.cr') }}: <bdi>{{ branch.commercialRegister }}</bdi></span>
          <span v-if="branch.vatNumber">{{ t('footer.vat') }}: <bdi>{{ branch.vatNumber }}</bdi></span>
        </p>
        <p>{{ t('footer.rights', { year, name: brandName }) }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-block-start: var(--space-section);
}
.footer__body {
  padding-block: var(--space-4) calc(var(--space-6) + var(--tabbar-height) + env(safe-area-inset-bottom));
  background: var(--navy) url('/images/pattern-navy.svg');
  color: #d9e0ec;
  font-size: var(--text-sm);
}
.footer__grid {
  display: grid;
  gap: var(--space-8);
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.footer__brand,
.footer__grid > section:last-child {
  grid-column: 1 / -1;
}
.footer__brand {
  text-align: center;
}
.footer__brand img {
  inline-size: 132px;
  margin: 0 auto var(--space-3);
}
.footer__brand p {
  color: var(--yellow);
  font-weight: var(--weight-bold);
}
.footer__social {
  display: flex;
  justify-content: center;
  gap: var(--space-2);
  margin-block-start: var(--space-4);
}
.footer__social a {
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.1);
  color: #fff;
  font-size: 1.3rem;
}
.footer__social a:hover {
  background: var(--yellow);
  color: var(--navy);
}
.footer h2 {
  margin-block-end: var(--space-2);
  color: var(--yellow);
  font-size: var(--text-base);
}
.footer nav a {
  display: inline-block;
  padding-block: 0.3rem;
}
.footer nav a:hover {
  color: var(--yellow);
}
@media (min-width: 1024px) {
  .footer__grid {
    grid-template-columns: 1.1fr 1fr 1fr 1.3fr;
  }
  .footer__brand,
  .footer__grid > section:last-child {
    grid-column: auto;
  }
  .footer__brand {
    text-align: start;
  }
  .footer__brand img {
    margin-inline: 0;
  }
  .footer__social {
    justify-content: flex-start;
  }
}
.footer__bottom {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-block-start: var(--space-8);
  font-size: var(--text-xs);
  color: #aeb9cc;
  text-align: center;
}
.footer__bottom .meta-list {
  justify-content: center;
}
</style>
