export interface ProductColor {
  name: string;
  hex: string;
}

export interface Category {
  id: string;
  name: string;
  arabicName?: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  arabicName?: string;
  categoryId: string;
  price: number;
  compareAtPrice?: number | null;
  description: string;
  fabric: string;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  inStock: boolean;
  featured: boolean;
  badge?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export type OrderStatus = 'new' | 'confirmed' | 'delivering' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: 'Cairo' | 'Giza';
  area: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  arabicName: string;
  tagline: string;
  subTagline: string;
  announcement: string;
  deliveryNote: string;
  deliveryFeeCairo: number;
  deliveryFeeGiza: number;
  freeDeliveryThreshold: number;
  currency: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappNumber: string;
  adminPin: string;
}

export interface StoreDatabase {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  orders: Order[];
}
