import type { LocationQueryRaw } from 'vue-router';
import type { ProductQuery, ProductSort } from '~/types/models';

const SORTS: readonly ProductSort[] = ['relevance', 'newest', 'price_asc', 'price_desc', 'discount'];
const PAGE_SIZE = 20;

/**
 * Search, order and page live in the URL (`?q=…&sort=price_asc&page=2`), so
 * results can be shared, crawled and survive reloads.
 */
export function useCatalogQuery(defaultSort?: ProductSort) {
  const route = useRoute();
  const router = useRouter();

  const state = computed(() => {
    const q = queryString(route.query, 'q')?.trim() ?? '';
    const fallback: ProductSort = q ? 'relevance' : (defaultSort ?? 'newest');
    const sort = queryString(route.query, 'sort') as ProductSort | undefined;
    return {
      q,
      page: Math.max(1, Math.floor(queryNumber(route.query, 'page') ?? 1)),
      sort: sort && SORTS.includes(sort) && (sort !== 'relevance' || q) ? sort : fallback,
      fallback,
    };
  });

  const apiQuery = computed<ProductQuery>(() => ({
    page: state.value.page,
    limit: PAGE_SIZE,
    searchTerm: state.value.q || undefined,
    sortBy: state.value.sort,
  }));

  const sorts = computed<ProductSort[]>(() => SORTS.filter((s) => s !== 'relevance' || !!state.value.q));

  function setSort(sort: ProductSort) {
    const query: LocationQueryRaw = { ...route.query, sort: sort === state.value.fallback ? undefined : sort };
    delete query.page;
    return router.push({ query });
  }

  /** Crawlable pagination links that keep the current search. */
  const pageLink = (page: number) => ({ query: { ...route.query, page: page > 1 ? String(page) : undefined } });

  return { state, apiQuery, sorts, setSort, pageLink };
}
