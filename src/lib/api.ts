import type { Category, Order, OrderStatus, Product, StoreSettings } from '../types';

const TOKEN_KEY = 'hawaa_admin_token';

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1500;
      let { width, height } = img;

      if (width <= maxDim && height <= maxDim && file.size <= 600 * 1024) {
        resolve(file);
        return;
      }

      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.86,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

async function request<T>(url: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAdminToken();
    if (token) headers['x-admin-token'] = token;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed');
  }
  return data as T;
}

export interface PublicStoreResponse {
  settings: Omit<StoreSettings, 'adminPin'>;
  categories: Category[];
  products: Product[];
}

export interface AdminDashboardResponse {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  orders: Order[];
}

export const api = {
  getStore: () => request<PublicStoreResponse>('/api/store'),

  createOrder: (payload: {
    customerName: string;
    phone: string;
    city: 'Cairo' | 'Giza';
    area: string;
    address: string;
    notes?: string;
    items: Order['items'];
  }) =>
    request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminLogin: (pin: string) =>
    request<{ token: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),

  getAdminDashboard: () => request<AdminDashboardResponse>('/api/admin/dashboard', {}, true),

  uploadImage: async (file: File): Promise<string> => {
    const optimized = await compressImageFile(file);
    const form = new FormData();
    form.append('image', optimized);
    const data = await request<{ url: string }>('/api/upload', { method: 'POST', body: form }, true);
    return data.url;
  },

  createCategory: (payload: Partial<Category>) =>
    request<Category>('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }, true),

  updateCategory: (id: string, payload: Partial<Category>) =>
    request<Category>(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, true),

  deleteCategory: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/categories/${id}`, { method: 'DELETE' }, true),

  createProduct: (payload: Partial<Product>) =>
    request<Product>('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }, true),

  updateProduct: (id: string, payload: Partial<Product>) =>
    request<Product>(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, true),

  duplicateProduct: (id: string) =>
    request<Product>(`/api/admin/products/${id}/duplicate`, { method: 'POST' }, true),

  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/products/${id}`, { method: 'DELETE' }, true),

  updateOrder: (id: string, payload: { status?: OrderStatus; notes?: string }) =>
    request<Order>(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, true),

  deleteOrder: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/orders/${id}`, { method: 'DELETE' }, true),

  updateSettings: (payload: Partial<StoreSettings>) =>
    request<{ settings: StoreSettings; token: string }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      true,
    ),
};
