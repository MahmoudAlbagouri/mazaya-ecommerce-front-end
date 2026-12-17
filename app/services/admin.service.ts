import type { Paginated } from '~/types/api';
import type {
  AdminCategory,
  AdminOrder,
  AdminProduct,
  Banner,
  CatalogPage,
  DashboardStats,
  OrdersPulse,
  OrderStatus,
  ProductQuery,
  Settings,
  UploadedFile,
  User,
} from '~/types/models';
import { createResource } from './resource';

export type UploadFolder = 'products' | 'categories' | 'banners' | 'general';

/** Back-office endpoints. */
export function useAdminService() {
  const api = useApi();

  return {
    stats: () => api<DashboardStats>('/dashboard/stats'),
    me: () => api<User>('/auth/me'),
    changePassword: (body: { currentPassword: string; newPassword: string }) =>
      api<{ changed: true }>('/auth/password', { method: 'PATCH', body }),

    products: {
      ...createResource<AdminProduct>(api, '/products'),
      search: (query: ProductQuery) =>
        api<CatalogPage>('/products/admin/all', { query: toApiQuery({ ...query }) }),
      quickEdit: (id: string, body: { stock?: number; isActive?: boolean }) =>
        api<AdminProduct>(`/products/${id}/quick`, { method: 'PATCH', body }),
    },

    categories: createResource<AdminCategory>(api, '/categories', '/categories/admin/all'),
    banners: createResource<Banner>(api, '/banners'),

    orders: {
      list: (query: { page?: number; limit?: number; status?: OrderStatus | 'open'; search?: string }) =>
        api<Paginated<AdminOrder>>('/orders/admin/all', { query: toApiQuery({ ...query }) }),
      get: (id: string) => api<AdminOrder>(`/orders/admin/${id}`),
      setStatus: (id: string, status: OrderStatus) =>
        api<AdminOrder>(`/orders/admin/${id}/status`, { method: 'PATCH', body: { status } }),
      pulse: () => api<OrdersPulse>('/orders/admin/pulse'),
    },

    settings: {
      get: () => api<Settings>('/settings'),
      update: (body: object) => api<Settings>('/settings', { method: 'PATCH', body }),
    },

    media: {
      upload: (folder: UploadFolder, files: File[]) => {
        const form = new FormData();
        files.forEach((file) => form.append('files', file));
        return api<UploadedFile[]>(`/media/upload/${folder}`, { method: 'POST', body: form });
      },
      list: (folder: UploadFolder) => api<UploadedFile[]>(`/media/list/${folder}`),
    },
  };
}
