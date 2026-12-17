import { defineStore } from 'pinia';
import type { ApiResponse } from '~/types/api';
import type { AuthSession, User } from '~/types/models';

const DAY = 60 * 60 * 24;

/** The admin's session. Visitors never sign in. */
export const useAuthStore = defineStore('auth', () => {
  const config = useRuntimeConfig();
  const nuxtApp = useNuxtApp();
  const cookie = {
    sameSite: 'lax' as const,
    secure: !import.meta.dev,
    path: '/',
    // As long as the API keeps a device signed in (its SESSION_DAYS).
    maxAge: 30 * DAY,
  };
  const accessToken = useCookie<string | null>('mazaya_admin', cookie);
  const refreshToken = useCookie<string | null>('mazaya_admin_refresh', cookie);
  const user = ref<User | null>(null);

  const isLoggedIn = computed(() => !!refreshToken.value);

  let refreshing: Promise<boolean> | null = null;

  /** Auth calls bypass `$api` so a failing refresh can never loop. */
  const authFetch = <T>(path: string, init: { body?: object; token?: string } = {}) =>
    $fetch<ApiResponse<T>>(path, {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: init.body,
      headers: {
        lang: (nuxtApp.$i18n as { locale: { value: string } }).locale.value,
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
    }).then(
      (r) => r.data,
      (error: unknown) => {
        throw toApiError(error);
      },
    );

  function setSession(session: AuthSession): void {
    accessToken.value = session.access_token;
    refreshToken.value = session.refresh_token;
    user.value = session.user;
  }

  function clearSession(): void {
    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;
  }

  async function login(email: string, password: string): Promise<void> {
    setSession(await authFetch<AuthSession>('/auth/login', { body: { email, password } }));
  }

  /** Concurrent 401s share one refresh request. */
  function refresh(): Promise<boolean> {
    if (!refreshToken.value) return Promise.resolve(false);
    refreshing ??= authFetch<AuthSession>('/auth/refresh-token', { token: refreshToken.value })
      .then((session) => {
        setSession(session);
        return true;
      })
      .catch((error: { status?: number }) => {
        // A dropped connection is not a reason to sign the branch out.
        if (error.status === 401) clearSession();
        return false;
      })
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  }

  async function logout(): Promise<void> {
    const token = accessToken.value;
    clearSession();
    if (token) await authFetch('/auth/logout', { token }).catch(() => undefined);
  }

  return { accessToken, refreshToken, user, isLoggedIn, clearSession, login, refresh, logout };
});
