import type {
  CatalogPage,
  CategoryNode,
  CategoryPage,
  HomePage,
  Product,
  ProductDetails,
  ProductQuery,
  SearchSuggestions,
  Settings,
} from '~/types/models';

/** Everything visitors browse. */
export function useCatalogService() {
  const api = useApi();
  return {
    settings: () => api<Settings>('/settings'),
    home: () => api<HomePage>('/home'),
    categories: () => api<CategoryNode[]>('/categories'),
    category: (slug: string, query: ProductQuery) =>
      api<CategoryPage>(`/categories/${encodeURIComponent(slug)}`, { query: toApiQuery({ ...query }) }),
    products: (query: ProductQuery) => api<CatalogPage>('/products', { query: toApiQuery({ ...query }) }),
    product: (slug: string) => api<ProductDetails>(`/products/detail/${encodeURIComponent(slug)}`),
    similar: (id: string) => api<Product[]>(`/products/${id}/similar`),
    suggest: (q: string) => api<SearchSuggestions>('/products/suggest', { query: { q } }),
  };
}
