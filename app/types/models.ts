import type { Id, IsoDate, PaginationMeta } from './api';

// ---------------------------------------------------------------- catalog

export interface CategoryCard {
  id: Id;
  slug: string;
  name: string;
  image: string | null;
}

export interface CategoryNode extends CategoryCard {
  children: CategoryCard[];
}

export interface Product {
  id: Id;
  slug: string;
  name: string;
  size: string | null;
  brand: string | null;
  summary: string | null;
  price: number;
  discountPrice: number | null;
  stock: number;
  isActive: boolean;
  mainImage: string;
  category: { id: Id; slug: string; name: string } | null;
}

export interface ProductDetails extends Product {
  sku: string | null;
  description: string | null;
  gallery: string[];
}

export type ProductSort = 'relevance' | 'newest' | 'price_asc' | 'price_desc' | 'discount';

export interface ProductQuery {
  page?: number;
  limit?: number;
  searchTerm?: string;
  categoryId?: Id;
  offers?: boolean;
  sortBy?: ProductSort;
  /** Back office only. */
  stock?: 'low' | 'out';
}

export interface CatalogPage {
  data: Product[];
  meta: PaginationMeta;
}

export interface CategoryPage extends CatalogPage {
  category: CategoryNode & { description: string | null; parent: CategoryCard | null };
}

export interface SearchSuggestions {
  products: Product[];
  total: number;
  categories: CategoryCard[];
}

export interface Banner {
  id: Id;
  image: string;
  mobileImage: string | null;
  titleAr: string;
  titleEn: string | null;
  link: string | null;
  order: number;
  isActive: boolean;
}

export interface HomePage {
  banners: Banner[];
  offers: Product[];
  rows: { category: CategoryCard; products: Product[] }[];
}

// ---------------------------------------------------------------- store

export interface Settings {
  branchNameAr: string | null;
  branchNameEn: string | null;
  addressAr: string | null;
  addressEn: string | null;
  hoursAr: string | null;
  hoursEn: string | null;
  mapUrl: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  tiktok: string | null;
  snapchat: string | null;
  x: string | null;
  acceptingOrders: boolean;
  prepTimeAr: string | null;
  prepTimeEn: string | null;
  minOrder: number;
  announcementAr: string | null;
  announcementEn: string | null;
  commercialRegister: string | null;
  vatNumber: string | null;
}

// ---------------------------------------------------------------- cart & orders

/** All a browser keeps about a cart: prices always come from the API. */
export interface StoredLine {
  productId: Id;
  quantity: number;
}

export interface CartLine {
  productId: Id;
  slug: string;
  name: string;
  size: string | null;
  image: string;
  quantity: number;
  available: number;
  unitPrice: number;
  effectivePrice: number;
  lineTotal: number;
}

export interface CartQuote {
  lines: CartLine[];
  totalQuantity: number;
  originalTotal: number;
  savings: number;
  total: number;
  adjusted: { productId: Id; name: string | null; to: number }[];
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderView {
  id: Id;
  number: string;
  status: OrderStatus;
  phone: string;
  total: number;
  savings: number;
  createdAt: IsoDate;
  readyAt: IsoDate | null;
  completedAt: IsoDate | null;
  cancelledAt: IsoDate | null;
  items: {
    id: number;
    name: string;
    size: string | null;
    image: string | null;
    quantity: number;
    unitPrice: number;
    slug: string | null;
  }[];
  canCancel: boolean;
}

/** Private link of an order placed from this browser. */
export interface OrderLink {
  orderId: Id;
  token: string;
}

export interface RememberedOrder extends OrderLink {
  number: string;
  at: IsoDate;
}

// ---------------------------------------------------------------- back office

export interface User {
  id: Id;
  name: string;
  email: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface Translated {
  languageCode: string;
}

export interface AdminProduct {
  id: Id;
  slug: string;
  sku: string | null;
  price: number;
  discountPrice: number | null;
  stock: number;
  isActive: boolean;
  mainImage: string;
  gallery: string[];
  categoryId: Id | null;
  translations: (Translated & {
    name: string;
    size: string | null;
    brand: string | null;
    summary: string | null;
    description: string | null;
  })[];
}

export interface AdminCategory {
  id: Id;
  slug: string;
  image: string | null;
  isActive: boolean;
  showInHome: boolean;
  order: number;
  parentId: Id | null;
  translations: (Translated & { name: string; description: string | null })[];
}

export interface AdminOrder {
  id: Id;
  number: string;
  phone: string;
  status: OrderStatus;
  language: string;
  total: number;
  savings: number;
  cancelledBy: 'customer' | 'store' | null;
  createdAt: IsoDate;
  readyAt: IsoDate | null;
  completedAt: IsoDate | null;
  cancelledAt: IsoDate | null;
  items: {
    id: number;
    name: string;
    size: string | null;
    sku: string | null;
    image: string | null;
    quantity: number;
    unitPrice: number;
    regularPrice: number;
  }[];
}

export interface OrdersPulse {
  new: number;
  preparing: number;
  ready: number;
  latestAt: IsoDate | null;
}

export interface DashboardStats {
  today: { orders: number; revenue: number };
  days: { day: string; orders: number; revenue: number }[];
  recentOrders: AdminOrder[];
  pulse: OrdersPulse;
  products: number;
  lowStock: { total: number; items: Product[] };
}

export interface UploadedFile {
  filename: string;
  url: string;
  size?: number;
  createdAt?: IsoDate;
}
