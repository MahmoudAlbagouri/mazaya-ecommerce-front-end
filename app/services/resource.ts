import type { ApiClient } from '~/plugins/01.api';

export interface Resource<T> {
  list(): Promise<T[]>;
  get(id: string): Promise<T>;
  create(payload: object): Promise<T>;
  update(id: string, payload: object): Promise<T>;
  remove(id: string): Promise<{ deleted: true; id: string }>;
}

/** Standard REST resource; `listPath` covers listings like `/categories/admin/all`. */
export function createResource<T>(api: ApiClient, basePath: string, listPath = basePath): Resource<T> {
  return {
    list: () => api<T[]>(listPath),
    get: (id) => api<T>(`${basePath}/${id}`),
    create: (payload) => api<T>(basePath, { method: 'POST', body: payload }),
    update: (id, payload) => api<T>(`${basePath}/${id}`, { method: 'PATCH', body: payload }),
    remove: (id) => api<{ deleted: true; id: string }>(`${basePath}/${id}`, { method: 'DELETE' }),
  };
}
