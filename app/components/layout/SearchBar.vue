<script setup lang="ts">
import { onClickOutside, watchDebounced } from '@vueuse/core';
import type { RouteLocationRaw } from 'vue-router';
import type { SearchSuggestions } from '~/types/models';

const MIN_CHARS = 2;
const RECENT_LIMIT = 6;
const LIST_ID = 'search-suggestions';

const { t } = useI18n();
const route = useRoute();
const catalog = useCatalogService();
const { price, number } = useLocalized();

const query = ref(typeof route.query.q === 'string' ? route.query.q : '');
const suggestions = ref<SearchSuggestions | null>(null);
/** The term `suggestions` belong to (highlighting must not jump ahead while typing). */
const resultsFor = ref('');
const loading = ref(false);
const open = ref(false);
const highlighted = ref(-1);
const input = ref<HTMLInputElement | null>(null);
const root = ref<HTMLElement | null>(null);
let requestId = 0;

/** Last searches on this device, newest first (never throws when storage is blocked). */
const recent = ref<string[]>([]);
onMounted(() => (recent.value = searchesStorage.read()));
function saveRecent(next: string[]) {
  recent.value = next.slice(0, RECENT_LIMIT);
  searchesStorage.write(recent.value);
}

const term = computed(() => query.value.trim());
const typing = computed(() => term.value.length >= MIN_CHARS);
const searchLink = (q: string): RouteLocationRaw => ({ path: '/products', query: { q } });

// Leaving the results page empties the box; opening one fills it.
watch(
  () => route.query.q,
  (q) => (query.value = typeof q === 'string' ? q : ''),
);

watchDebounced(
  query,
  async (value) => {
    const current = ++requestId;
    highlighted.value = -1;
    const q = value.trim();
    if (q.length < MIN_CHARS || !open.value) {
      if (q.length < MIN_CHARS) suggestions.value = null;
      loading.value = false;
      return;
    }
    loading.value = true;
    try {
      const found = await catalog.suggest(q);
      if (current !== requestId) return;
      suggestions.value = found;
      resultsFor.value = q;
    } catch {
      if (current === requestId) suggestions.value = null;
    } finally {
      if (current === requestId) loading.value = false;
    }
  },
  { debounce: 220 },
);

interface PanelItem {
  to: RouteLocationRaw;
  /** What to remember as a recent search when chosen. */
  term: string;
}

/** Everything the arrow keys move through, in display order. */
const items = computed<PanelItem[]>(() => {
  if (!typing.value) return recent.value.map((q) => ({ to: searchLink(q), term: q }));
  const s = suggestions.value;
  if (!s) return [];
  const q = resultsFor.value;
  return [
    ...s.categories.map((c) => ({ to: `/category/${c.slug}`, term: q })),
    ...s.products.map((p) => ({ to: `/product/${p.slug}`, term: q })),
    ...(s.total ? [{ to: searchLink(q), term: q }] : []),
  ];
});

const productsAt = computed(() => suggestions.value?.categories.length ?? 0);
const viewAllAt = computed(() => productsAt.value + (suggestions.value?.products.length ?? 0));
const hasResults = computed(() => !!suggestions.value && items.value.length > 0);
const showPanel = computed(() => open.value && (typing.value || recent.value.length > 0));
const optionId = (index: number) => `${LIST_ID}-${index}`;

function close() {
  open.value = false;
  highlighted.value = -1;
}

onClickOutside(root, close);

function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget && !root.value?.contains(event.relatedTarget as Node)) close();
}

function remember(q: string) {
  const value = q.trim();
  if (value.length < MIN_CHARS) return;
  saveRecent([value, ...recent.value.filter((item) => item.toLowerCase() !== value.toLowerCase())]);
}

function forget(q: string) {
  saveRecent(recent.value.filter((item) => item !== q));
  input.value?.focus();
}

/** Clicks on panel links: the link navigates, this records and closes. */
function chose(item: PanelItem | undefined) {
  if (item) remember(item.term);
  close();
}

async function go(item: PanelItem) {
  chose(item);
  input.value?.blur();
  await navigateTo(item.to);
}

function submit() {
  const selected = items.value[highlighted.value];
  if (selected) return go(selected);
  if (term.value) return go({ to: searchLink(term.value), term: term.value });
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') return close();
  const count = items.value.length;
  if (!count || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
  event.preventDefault();
  open.value = true;
  const step = event.key === 'ArrowDown' ? 1 : -1;
  highlighted.value = highlighted.value < 0 && step < 0 ? count - 1 : (highlighted.value + step + count) % count;
}
</script>

<template>
  <div ref="root" class="search" @focusout="onFocusOut">
    <form class="search__form" role="search" action="/products" @submit.prevent="submit">
      <input
        ref="input"
        v-model="query"
        type="search"
        name="q"
        class="search__input"
        :placeholder="t('search.placeholder')"
        :aria-label="t('search.label')"
        autocomplete="off"
        enterkeyhint="search"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="showPanel"
        :aria-controls="LIST_ID"
        :aria-activedescendant="showPanel && highlighted >= 0 ? optionId(highlighted) : undefined"
        @focus="open = true"
        @input="open = true"
        @keydown="onKeydown"
      />
      <button v-if="query" type="button" class="search__clear" :aria-label="t('search.clear')" @click="(query = ''), input?.focus()">
        <Icon name="ph:x-bold" />
      </button>
      <button type="submit" class="search__submit" :aria-label="t('search.submit')">
        <BaseSpinner v-if="loading" size="1.2rem" />
        <Icon v-else name="ph:magnifying-glass-bold" />
      </button>
    </form>

    <Transition name="slide-up">
      <div v-if="showPanel" class="search__panel">
        <template v-if="!typing">
          <div class="search__head">
            <span>{{ t('search.recent') }}</span>
            <button type="button" class="search__action" @mousedown.prevent @click="saveRecent([])">{{ t('search.clearRecent') }}</button>
          </div>
          <ul :id="LIST_ID" role="listbox" :aria-label="t('search.recent')">
            <li
              v-for="(q, index) in recent"
              :id="optionId(index)"
              :key="q"
              role="option"
              :aria-selected="index === highlighted"
              class="search__recent"
              :class="{ 'is-active': index === highlighted }"
            >
              <NuxtLink :to="searchLink(q)" class="search__item" @click="chose(items[index])">
                <Icon name="ph:clock-counter-clockwise" aria-hidden="true" />{{ q }}
              </NuxtLink>
              <button type="button" class="search__remove" :aria-label="t('search.removeRecent', { q })" @mousedown.prevent @click="forget(q)">
                <Icon name="ph:x" />
              </button>
            </li>
          </ul>
        </template>

        <div v-else-if="hasResults && suggestions" :id="LIST_ID" role="listbox" :aria-label="t('search.label')">
          <NuxtLink
            v-for="(category, i) in suggestions.categories"
            :id="optionId(i)"
            :key="category.id"
            :to="`/category/${category.slug}`"
            role="option"
            :aria-selected="i === highlighted"
            class="search__item search__item--category"
            :class="{ 'is-active': i === highlighted }"
            @click="chose(items[i])"
          >
            <Icon name="ph:squares-four-fill" aria-hidden="true" />
            <HighlightText :text="category.name" :query="resultsFor" class="search__name" />
            <Icon name="ph:caret-right" class="flip-rtl" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink
            v-for="(product, i) in suggestions.products"
            :id="optionId(productsAt + i)"
            :key="product.id"
            :to="`/product/${product.slug}`"
            role="option"
            :aria-selected="productsAt + i === highlighted"
            class="search__item"
            :class="{ 'is-active': productsAt + i === highlighted }"
            @click="chose(items[productsAt + i])"
          >
            <BaseImage :src="product.mainImage" alt="" :width="56" :height="56" ratio="1" fit="contain" class="search__thumb" />
            <span class="search__name">
              <HighlightText :text="product.name" :query="resultsFor" />
              <small>{{ product.size }}</small>
            </span>
            <strong>{{ price(displayPrice(product).price) }}</strong>
          </NuxtLink>
          <NuxtLink
            v-if="suggestions.total"
            :id="optionId(viewAllAt)"
            :to="searchLink(resultsFor)"
            role="option"
            :aria-selected="viewAllAt === highlighted"
            class="search__all"
            :class="{ 'is-active': viewAllAt === highlighted }"
            @click="chose(items[viewAllAt])"
          >
            {{ t('search.viewAll', { count: number(suggestions.total) }) }}
          </NuxtLink>
        </div>

        <div v-else-if="suggestions && !loading" class="search__empty">
          <p>{{ t('search.noResults', { q: resultsFor }) }}</p>
          <small>{{ t('search.noResultsHint') }}</small>
        </div>
        <p v-else class="search__empty">{{ t('common.loading') }}…</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.search {
  position: relative;
  inline-size: 100%;
}
.search__form {
  display: flex;
  align-items: center;
  block-size: 2.9rem;
  padding: 3px;
  border-radius: var(--radius-md);
  background: #fff;
}
.search__form:focus-within {
  box-shadow: 0 0 0 3px var(--yellow);
}
.search__input {
  flex: 1;
  min-inline-size: 0;
  block-size: 100%;
  padding-inline: var(--space-3);
  border: none;
  outline: none;
  background: none;
  color: var(--navy);
}
.search__input::placeholder {
  color: var(--color-text-subtle);
  opacity: 1;
}
.search__input::-webkit-search-cancel-button {
  display: none;
}
.search__clear {
  padding: 0.6rem;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}
.search__submit {
  display: grid;
  place-items: center;
  inline-size: 2.9rem;
  block-size: 100%;
  border-radius: 9px;
  background: var(--yellow);
  color: var(--navy);
  font-size: 1.2rem;
}
.search__submit:hover {
  background: var(--lemon);
}
.search__panel {
  position: absolute;
  inset-inline: 0;
  inset-block-start: calc(100% + 6px);
  z-index: var(--z-dropdown);
  max-block-size: min(70vh, 34rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--space-2);
  border-radius: var(--radius-lg);
  background: #fff;
  color: var(--navy);
  box-shadow: var(--shadow-lg);
}
.search__head {
  display: flex;
  justify-content: space-between;
  padding: var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
.search__action {
  color: var(--color-link);
  font-weight: var(--weight-bold);
}
.search__recent {
  display: flex;
  align-items: center;
}
.search__item {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-3);
  min-inline-size: 0;
  padding: 0.5rem 0.6rem;
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
}
.search__item:hover,
.search__item.is-active,
.search__recent.is-active .search__item {
  background: var(--cream);
}
.search__item--category {
  font-weight: var(--weight-bold);
}
.search__item--category > :first-child {
  font-size: 1.3rem;
  color: var(--amber);
}
.search__thumb {
  flex-shrink: 0;
  inline-size: 3rem;
}
.search__name {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-inline-size: 0;
  font-weight: var(--weight-medium);
}
.search__name small {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}
.search__item strong {
  white-space: nowrap;
}
.search__remove {
  padding: 0.6rem;
  color: var(--color-text-subtle);
}
.search__all {
  display: block;
  margin-block-start: var(--space-1);
  padding: 0.7rem;
  border-radius: var(--radius-sm);
  text-align: center;
  color: var(--color-link);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}
.search__all:hover,
.search__all.is-active {
  background: var(--cream);
}
.search__empty {
  padding: var(--space-5) var(--space-3);
  text-align: center;
  font-size: var(--text-sm);
}
.search__empty small {
  color: var(--color-text-muted);
}
</style>
