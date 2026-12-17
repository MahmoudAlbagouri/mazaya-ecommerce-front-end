<script setup lang="ts">
import { NuxtLink } from '#components';
import type { Banner } from '~/types/models';

const props = defineProps<{ banners: Banner[] }>();

const { t, locale } = useI18n();
const track = ref<HTMLElement | null>(null);
const { activeIndex, goTo } = useScroller(track, { autoplay: 6000 });

const slides = computed(() =>
  props.banners.map((banner) => {
    const internal = banner.link?.startsWith('/');
    return {
      ...banner,
      title: (locale.value === 'en' && banner.titleEn) || banner.titleAr,
      tag: banner.link ? (internal ? NuxtLink : 'a') : 'div',
      attrs: !banner.link ? {} : internal ? { to: banner.link } : { href: banner.link, target: '_blank', rel: 'noopener noreferrer' },
    };
  }),
);
</script>

<template>
  <section class="container banners" :aria-label="t('home.banners')">
    <div ref="track" class="scroller banners__track" data-page="full">
      <component
        :is="slide.tag"
        v-for="(slide, index) in slides"
        :key="slide.id"
        v-bind="slide.attrs"
        class="banners__slide"
        :aria-label="slide.title"
      >
        <picture>
          <source v-if="slide.mobileImage" media="(max-width: 640px)" :srcset="slide.mobileImage" />
          <img :src="slide.image" :alt="slide.title" :loading="index ? 'lazy' : 'eager'" />
        </picture>
      </component>
    </div>
    <div v-if="slides.length > 1" class="banners__dots">
      <button
        v-for="(slide, index) in slides"
        :key="slide.id"
        type="button"
        :class="{ 'is-active': index === activeIndex }"
        :aria-label="t('home.bannerOf', { n: index + 1, total: slides.length })"
        @click="goTo(index)"
      />
    </div>
  </section>
</template>

<style scoped>
.banners {
  padding-block-start: var(--space-section);
}
.banners__track {
  gap: 0;
  border-radius: var(--radius-xl);
  scroll-snap-type: x mandatory;
}
.banners__slide {
  inline-size: 100%;
}
.banners__slide img {
  inline-size: 100%;
  aspect-ratio: 16 / 6;
  object-fit: cover;
}
@media (max-width: 640px) {
  .banners__slide:has(source) img {
    aspect-ratio: 4 / 3;
  }
}
.banners__dots {
  display: flex;
  justify-content: center;
  margin-block-start: var(--space-2);
}
.banners__dots button {
  padding: 10px 4px;
}
.banners__dots button::before {
  content: '';
  display: block;
  inline-size: 0.6rem;
  block-size: 0.6rem;
  border-radius: var(--radius-full);
  background: var(--color-border-strong);
  transition: inline-size var(--duration-base) ease;
}
.banners__dots button.is-active::before {
  inline-size: 1.6rem;
  background: var(--navy);
}
</style>
