import type { FetchError, FetchOptions, ResponseType } from 'ofetch';
import type { ApiResponse } from '~/types/api';

export type ApiOptions = Omit<FetchOptions<'json'>, 'body'> & {
  body?: unknown;
  /** Internal: set on the single retry after a token refresh. */
  _retried?: boolean;
};

export type ApiClient = <T>(url: string, options?: ApiOptions) => Promise<T>;

/** `$fetch` without Nitro's route typing (the API is a separate server). */
type Fetcher = <T>(url: string, options?: FetchOptions<ResponseType>) => Promise<T>;

/**
 * During SSR every API call comes from this server's IP. Tells the API which
 * visitor it is for, so rate limits count visitors instead of the storefront.
 * The shared secret stays on the server (private runtime config).
 */
function ssrVisitorHeaders(): Record<string, string> {
  const secret = useRuntimeConfig().apiSsrSecret;
  const request = useRequestEvent()?.node.req;
  if (!secret || !request) return {};
  // The last entry is the one our own proxy added; earlier ones can be forged.
  const forwarded = [request.headers['x-forwarded-for']].flat().join(',').split(',').pop()?.trim();
  const ip = forwarded || request.socket.remoteAddress;
  return ip ? { 'x-storefront-secret': secret, 'x-storefront-client-ip': ip } : {};
}

/**
 * The only HTTP client of the app (`useApi()` / `$api`):
 * base URL, language + auth headers, envelope unwrapping, one transparent
 * token refresh on 401, and normalized `ApiError`s.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const auth = useAuthStore();
  const locale = () => (nuxtApp.$i18n as { locale: { value: string } }).locale.value;
  const visitorHeaders = import.meta.server ? ssrVisitorHeaders() : {};

  const http = $fetch.create({
    baseURL: config.public.apiBase,
    retry: 0,
    onRequest({ options }) {
      const headers = new Headers(options.headers as HeadersInit | undefined);
      headers.set('Accept', 'application/json');
      headers.set('lang', locale());
      headers.set('Accept-Language', locale());
      if (auth.accessToken && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${auth.accessToken}`);
      }
      for (const [name, value] of Object.entries(visitorHeaders)) headers.set(name, value);
      options.headers = headers;
    },
  }) as unknown as Fetcher;

  const api: ApiClient = async <T>(url: string, options: ApiOptions = {}): Promise<T> => {
    try {
      const response = await http<ApiResponse<T>>(url, options as FetchOptions);
      return response.data;
    } catch (error) {
      const status = (error as FetchError).response?.status;
      const canRefresh =
        status === 401 && !options._retried && !!auth.refreshToken;

      if (canRefresh && (await auth.refresh())) {
        return api<T>(url, { ...options, _retried: true });
      }
      // `refresh` clears the session only when the API really ended it.
      if (status === 401 && options._retried) auth.clearSession();
      if (status === 401 && !auth.isLoggedIn && url !== '/auth/login') {
        if (import.meta.client) {
          const { path, fullPath } = useRoute();
          // Only the back office needs a session; visitors are never sent anywhere.
          if (path.startsWith('/admin') && path !== '/admin/login') {
            await navigateTo({ path: '/admin/login', query: { redirect: fullPath } });
          }
        }
      }
      throw toApiError(error);
    }
  };

  return { provide: { api } };
});
