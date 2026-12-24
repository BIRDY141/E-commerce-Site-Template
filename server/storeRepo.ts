import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Category,
  Order,
  OrderStatus,
  Product,
  ProductColor,
  StoreDatabase,
  StoreSettings,
  StoreThemeConfig,
} from '../src/types';
import { initialStoreData } from './seed.js';
import { mergeThemeConfig } from '../src/lib/theme.js';

try {
  process.loadEnvFile?.();
} catch {
  // .env is optional on Vercel where environment variables are injected directly
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORAGE_ROOT = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : __dirname;
const DATA_DIR = path.join(STORAGE_ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');
export const LOCAL_UPLOADS_DIR = path.join(STORAGE_ROOT, 'uploads');

const SUPABASE_BUCKET = 'product-images';

function createBaseSupabaseClient(): {
  client: SupabaseClient | null;
  usesServiceRole: boolean;
} {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const pubKey = process.env.SUPABASE_KEY?.trim();
  const activeKey =
    serviceKey && !serviceKey.includes('YOUR_SERVICE_ROLE') ? serviceKey : pubKey;

  if (!url || !activeKey || url.includes('YOUR_PROJECT_ID')) {
    return { client: null, usesServiceRole: false };
  }

  return {
    client: createClient(url, activeKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    usesServiceRole: Boolean(serviceKey && activeKey === serviceKey),
  };
}

const { client: baseSupabase, usesServiceRole } = createBaseSupabaseClient();

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;

async function getAuthedSupabase(): Promise<SupabaseClient | null> {
  if (!baseSupabase) return null;
  if (usesServiceRole) return baseSupabase;

  const email = process.env.SUPABASE_ADMIN_EMAIL?.trim();
  const password = process.env.SUPABASE_ADMIN_PASSWORD?.trim();
  if (!email || !password) return baseSupabase;

  const now = Math.floor(Date.now() / 1000);
  if (!cachedToken || now >= cachedTokenExpiresAt - 120) {
    const { data, error } = await baseSupabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      throw new Error(`Supabase service authentication failed: ${error?.message || 'No session'}`);
    }
    cachedToken = data.session.access_token;
    cachedTokenExpiresAt = data.session.expires_at || now + 3300;
  }

  return createClient(
    process.env.SUPABASE_URL!.trim(),
    process.env.SUPABASE_KEY!.trim(),
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        headers: {
          Authorization: `Bearer ${cachedToken}`,
        },
      },
    },
  );
}

export function isSupabaseEnabled(): boolean {
  return baseSupabase !== null;
}

function makeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || `cat-${Date.now()}`
  );
}

function readLocalDb(): StoreDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    writeLocalDb(initialStoreData);
    return structuredClone(initialStoreData);
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as StoreDatabase;
  } catch {
    writeLocalDb(initialStoreData);
    return structuredClone(initialStoreData);
  }
}

function writeLocalDb(db: StoreDatabase): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempFile, DATA_FILE);
}

function rowToSettings(row: Record<string, unknown>): StoreSettings {
  return {
    storeName: String(row.store_name ?? 'Your Brand'),
    arabicName: String(row.arabic_name ?? ''),
    tagline: String(row.tagline ?? ''),
    subTagline: String(row.sub_tagline ?? ''),
    announcement: String(row.announcement ?? ''),
    deliveryNote: String(row.delivery_note ?? ''),
    deliveryFeeCairo: Number(row.delivery_fee_cairo ?? 65),
    deliveryFeeGiza: Number(row.delivery_fee_giza ?? 65),
    freeDeliveryThreshold: Number(row.free_delivery_threshold ?? 1200),
    currency: String(row.currency ?? 'EGP'),
    instagramHandle: String(row.instagram_handle ?? '@yourstore'),
    instagramUrl: String(row.instagram_url ?? ''),
    whatsappNumber: String(row.whatsapp_number ?? ''),
    adminPin: String(row.admin_pin ?? process.env.ADMIN_PIN ?? '1234'),
    theme: mergeThemeConfig(row.theme_config as Partial<StoreThemeConfig> | undefined),
  };
}

function settingsToRow(s: StoreSettings) {
  return {
    id: 'main',
    store_name: s.storeName,
    arabic_name: s.arabicName,
    tagline: s.tagline,
    sub_tagline: s.subTagline,
    announcement: s.announcement,
    delivery_note: s.deliveryNote,
    delivery_fee_cairo: s.deliveryFeeCairo,
    delivery_fee_giza: s.deliveryFeeGiza,
    free_delivery_threshold: s.freeDeliveryThreshold,
    currency: s.currency,
    instagram_handle: s.instagramHandle,
    instagram_url: s.instagramUrl,
    whatsapp_number: s.whatsappNumber,
    admin_pin: s.adminPin,
    theme_config: mergeThemeConfig(s.theme),
  };
}

function rowToCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    arabicName: String(row.arabic_name ?? ''),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    image: String(row.image ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function categoryToRow(c: Category) {
  return {
    id: c.id,
    name: c.name,
    arabic_name: c.arabicName || '',
    slug: c.slug,
    description: c.description || '',
    image: c.image || '',
    sort_order: c.sortOrder,
  };
}

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    arabicName: String(row.arabic_name ?? ''),
    categoryId: String(row.category_id),
    price: Number(row.price ?? 0),
    compareAtPrice:
      row.compare_at_price !== null && row.compare_at_price !== undefined
        ? Number(row.compare_at_price)
        : null,
    description: String(row.description ?? ''),
    fabric: String(row.fabric ?? ''),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : ['Free Size'],
    colors: Array.isArray(row.colors) ? (row.colors as ProductColor[]) : [],
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    inStock: Boolean(row.in_stock),
    featured: Boolean(row.featured),
    badge: String(row.badge ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function productToRow(p: Product) {
  return {
    id: p.id,
    name: p.name,
    arabic_name: p.arabicName || '',
    category_id: p.categoryId,
    price: p.price,
    compare_at_price: p.compareAtPrice ?? null,
    description: p.description || '',
    fabric: p.fabric || '',
    sizes: p.sizes,
    colors: p.colors,
    images: p.images,
    in_stock: p.inStock,
    featured: p.featured,
    badge: p.badge || '',
    created_at: p.createdAt,
  };
}

function rowToOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    city: String(row.city || 'Cairo'),
    area: String(row.area),
    address: String(row.address),
    notes: String(row.notes ?? ''),
    items: Array.isArray(row.items) ? (row.items as Order['items']) : [],
    subtotal: Number(row.subtotal ?? 0),
    deliveryFee: Number(row.delivery_fee ?? 0),
    total: Number(row.total ?? 0),
    status: (row.status as OrderStatus) || 'new',
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function orderToRow(o: Order) {
  return {
    id: o.id,
    order_number: o.orderNumber,
    customer_name: o.customerName,
    phone: o.phone,
    city: o.city,
    area: o.area,
    address: o.address,
    notes: o.notes || '',
    items: o.items,
    subtotal: o.subtotal,
    delivery_fee: o.deliveryFee,
    total: o.total,
    status: o.status,
    created_at: o.createdAt,
  };
}

let seededCheckDone = false;

async function ensureSupabaseSeeded(client: SupabaseClient): Promise<void> {
  if (seededCheckDone) return;
  const { data: existing, error } = await client
    .from('store_settings')
    .select('id')
    .eq('id', 'main')
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase database error: ${error.message}`);
  }

  if (!existing) {
    const seedSettings: StoreSettings = {
      ...initialStoreData.settings,
      adminPin: process.env.ADMIN_PIN || initialStoreData.settings.adminPin,
    };
    const sRes = await client.from('store_settings').upsert(settingsToRow(seedSettings));
    if (sRes.error) throw new Error(sRes.error.message);

    if (initialStoreData.categories.length > 0) {
      const cRes = await client
        .from('categories')
        .upsert(initialStoreData.categories.map(categoryToRow));
      if (cRes.error) throw new Error(cRes.error.message);
    }
    if (initialStoreData.products.length > 0) {
      const pRes = await client
        .from('products')
        .upsert(initialStoreData.products.map(productToRow));
      if (pRes.error) throw new Error(pRes.error.message);
    }
  }
  seededCheckDone = true;
}

const SEEDED_PROTECTED_FILES = new Set([
  'hero-flatlay.jpg',
  'pajama-teddy.jpg',
  'pajama-bows.jpg',
  'pajama-velvet-burgundy.jpg',
  'robe-three-piece.jpg',
  'pajama-polka-feather.jpg',
  'pajama-plus-cotton.jpg',
  'accessories-cozy-set.jpg',
]);

async function removeUnusedStorageImages(
  supabase: SupabaseClient,
  urls: string[],
): Promise<void> {
  const marker = `/storage/v1/object/public/${SUPABASE_BUCKET}/`;
  const candidates = urls
    .filter((u) => typeof u === 'string' && u.includes(marker))
    .map((u) => u.split(marker)[1].split('?')[0])
    .filter((name) => name && !SEEDED_PROTECTED_FILES.has(name));

  if (candidates.length === 0) return;

  const [prodsRes, catsRes] = await Promise.all([
    supabase.from('products').select('images'),
    supabase.from('categories').select('image'),
  ]);

  const inUse = new Set<string>();
  for (const row of prodsRes.data || []) {
    if (Array.isArray(row.images)) {
      for (const img of row.images) {
        if (typeof img === 'string' && img.includes(marker)) {
          inUse.add(img.split(marker)[1].split('?')[0]);
        }
      }
    }
  }
  for (const row of catsRes.data || []) {
    if (typeof row.image === 'string' && row.image.includes(marker)) {
      inUse.add(row.image.split(marker)[1].split('?')[0]);
    }
  }

  const toDelete = [...new Set(candidates)].filter((name) => !inUse.has(name));
  if (toDelete.length > 0) {
    await supabase.storage.from(SUPABASE_BUCKET).remove(toDelete).catch(() => {});
  }
}

export const storeRepo = {
  async getSettings(): Promise<StoreSettings> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const local = readLocalDb().settings;
      return { ...local, theme: mergeThemeConfig(local.theme) };
    }
    await ensureSupabaseSeeded(supabase);
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 'main')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to load store settings');
    return rowToSettings(data as Record<string, unknown>);
  },

  async getPublicStore(): Promise<{
    settings: Omit<StoreSettings, 'adminPin'>;
    categories: Category[];
    products: Product[];
  }> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const { adminPin: _pin, ...publicSettings } = db.settings;
      return {
        settings: { ...publicSettings, theme: mergeThemeConfig(publicSettings.theme) },
        categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
        products: [...db.products].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
      };
    }

    await ensureSupabaseSeeded(supabase);
    const [settingsRes, catsRes, prodsRes] = await Promise.all([
      supabase.from('store_settings').select('*').eq('id', 'main').single(),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
    ]);

    if (settingsRes.error) throw new Error(settingsRes.error.message);
    const fullSettings = rowToSettings(settingsRes.data as Record<string, unknown>);
    const { adminPin: _pin, ...publicSettings } = fullSettings;

    return {
      settings: publicSettings,
      categories: (catsRes.data || []).map((r) => rowToCategory(r as Record<string, unknown>)),
      products: (prodsRes.data || []).map((r) => rowToProduct(r as Record<string, unknown>)),
    };
  },

  async getAdminDashboard(): Promise<StoreDatabase> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      return {
        settings: { ...db.settings, theme: mergeThemeConfig(db.settings.theme) },
        categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
        products: [...db.products].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
        orders: [...db.orders].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
      };
    }

    await ensureSupabaseSeeded(supabase);
    const [settingsRes, catsRes, prodsRes, ordersRes] = await Promise.all([
      supabase.from('store_settings').select('*').eq('id', 'main').single(),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ]);

    if (settingsRes.error) throw new Error(settingsRes.error.message);

    return {
      settings: rowToSettings(settingsRes.data as Record<string, unknown>),
      categories: (catsRes.data || []).map((r) => rowToCategory(r as Record<string, unknown>)),
      products: (prodsRes.data || []).map((r) => rowToProduct(r as Record<string, unknown>)),
      orders: (ordersRes.data || []).map((r) => rowToOrder(r as Record<string, unknown>)),
    };
  },

  async createOrder(input: {
    customerName: string;
    phone: string;
    city: string;
    area: string;
    address: string;
    notes?: string;
    items: Order['items'];
  }): Promise<Order> {
    const supabase = await getAuthedSupabase();
    const settings = await this.getSettings();
    const chosenCity = input.city?.trim() || settings.theme.deliveryZones[0]?.name || 'Cairo';
    const subtotal = input.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0,
    );
    const matchedZone = settings.theme.deliveryZones.find(
      (z) => z.name.toLowerCase() === chosenCity.toLowerCase(),
    );
    const baseFee = matchedZone
      ? Number(matchedZone.fee)
      : chosenCity.toLowerCase() === 'giza'
        ? settings.deliveryFeeGiza
        : settings.deliveryFeeCairo;
    const deliveryFee =
      settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold
        ? 0
        : baseFee;

    let orderCount = 0;
    if (!supabase) {
      orderCount = readLocalDb().orders.length;
    } else {
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true });
      orderCount = count || 0;
    }

    const newOrder: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber: `ORD-${1001 + orderCount}`,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      city: chosenCity,
      area: input.area.trim(),
      address: input.address.trim(),
      notes: input.notes?.trim() || '',
      items: input.items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    if (!supabase) {
      const db = readLocalDb();
      db.orders.unshift(newOrder);
      writeLocalDb(db);
      return newOrder;
    }

    const { error } = await supabase.from('orders').insert(orderToRow(newOrder));
    if (error) throw new Error(error.message);
    return newOrder;
  },

  async createCategory(body: Partial<Category>): Promise<Category> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const maxOrder = db.categories.reduce((max, c) => Math.max(max, c.sortOrder), -1);
      const category: Category = {
        id: `cat-${crypto.randomUUID().slice(0, 8)}`,
        name: body.name!.trim(),
        arabicName: body.arabicName?.trim() || '',
        slug: makeSlug(body.name!),
        description: body.description?.trim() || '',
        image: body.image?.trim() || '/placeholders/collection.svg',
        sortOrder: maxOrder + 1,
      };
      db.categories.push(category);
      writeLocalDb(db);
      return category;
    }

    const { data: rows } = await supabase
      .from('categories')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);
    const maxOrder = rows && rows.length > 0 ? Number(rows[0].sort_order) : -1;

    const category: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name!.trim(),
      arabicName: body.arabicName?.trim() || '',
      slug: makeSlug(body.name!),
      description: body.description?.trim() || '',
      image: body.image?.trim() || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg',
      sortOrder: maxOrder + 1,
    };

    const { error } = await supabase.from('categories').insert(categoryToRow(category));
    if (error) throw new Error(error.message);
    return category;
  },

  async updateCategory(id: string, body: Partial<Category>): Promise<Category | null> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const existing = db.categories[idx];
      const updated: Category = {
        ...existing,
        name: body.name !== undefined ? body.name.trim() : existing.name,
        arabicName: body.arabicName !== undefined ? body.arabicName.trim() : existing.arabicName,
        slug: body.name !== undefined ? makeSlug(body.name) : existing.slug,
        description:
          body.description !== undefined ? body.description.trim() : existing.description,
        image: body.image !== undefined ? body.image.trim() : existing.image,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : existing.sortOrder,
      };
      db.categories[idx] = updated;
      writeLocalDb(db);
      return updated;
    }

    const { data: existingRow } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!existingRow) return null;
    const existing = rowToCategory(existingRow as Record<string, unknown>);

    const updated: Category = {
      ...existing,
      name: body.name !== undefined ? body.name.trim() : existing.name,
      arabicName: body.arabicName !== undefined ? body.arabicName.trim() : existing.arabicName,
      slug: body.name !== undefined ? makeSlug(body.name) : existing.slug,
      description:
        body.description !== undefined ? body.description.trim() : existing.description,
      image: body.image !== undefined ? body.image.trim() : existing.image,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : existing.sortOrder,
    };

    const { error } = await supabase
      .from('categories')
      .update(categoryToRow(updated))
      .eq('id', id);
    if (error) throw new Error(error.message);
    return updated;
  },

  async deleteCategory(id: string): Promise<boolean> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      db.categories.splice(idx, 1);
      writeLocalDb(db);
      return true;
    }

    const { data: cat } = await supabase
      .from('categories')
      .select('image')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);

    if (cat?.image && typeof cat.image === 'string') {
      await removeUnusedStorageImages(supabase, [cat.image]);
    }
    return true;
  },

  async createProduct(body: Partial<Product>): Promise<Product> {
    const supabase = await getAuthedSupabase();
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name!.trim(),
      arabicName: body.arabicName?.trim() || '',
      categoryId: body.categoryId!,
      price: Math.max(0, Number(body.price) || 0),
      compareAtPrice:
        body.compareAtPrice && Number(body.compareAtPrice) > 0
          ? Number(body.compareAtPrice)
          : null,
      description: body.description?.trim() || '',
      fabric: body.fabric?.trim() || 'Cotton Blend',
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0 ? body.sizes : ['Free Size'],
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: 'Baby Pink', hex: '#F3C6D1' }],
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ['/placeholders/product.svg'],
      inStock: body.inStock !== false,
      featured: Boolean(body.featured),
      badge: body.badge?.trim() || '',
      createdAt: new Date().toISOString(),
    };

    if (!supabase) {
      const db = readLocalDb();
      db.products.unshift(product);
      writeLocalDb(db);
      return product;
    }

    const { error } = await supabase.from('products').insert(productToRow(product));
    if (error) throw new Error(error.message);
    return product;
  },

  async updateProduct(id: string, body: Partial<Product>): Promise<Product | null> {
    const supabase = await getAuthedSupabase();
    let existing: Product | null = null;
    if (!supabase) {
      const db = readLocalDb();
      existing = db.products.find((p) => p.id === id) || null;
    } else {
      const { data } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
      if (data) existing = rowToProduct(data as Record<string, unknown>);
    }

    if (!existing) return null;

    const updated: Product = {
      ...existing,
      name: body.name !== undefined ? body.name.trim() : existing.name,
      arabicName: body.arabicName !== undefined ? body.arabicName.trim() : existing.arabicName,
      categoryId: body.categoryId !== undefined ? body.categoryId : existing.categoryId,
      price: body.price !== undefined ? Math.max(0, Number(body.price) || 0) : existing.price,
      compareAtPrice:
        body.compareAtPrice !== undefined
          ? body.compareAtPrice && Number(body.compareAtPrice) > 0
            ? Number(body.compareAtPrice)
            : null
          : existing.compareAtPrice,
      description: body.description !== undefined ? body.description.trim() : existing.description,
      fabric: body.fabric !== undefined ? body.fabric.trim() : existing.fabric,
      sizes: body.sizes !== undefined ? body.sizes : existing.sizes,
      colors: body.colors !== undefined ? body.colors : existing.colors,
      images: body.images !== undefined ? body.images : existing.images,
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : existing.inStock,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
      badge: body.badge !== undefined ? body.badge.trim() : existing.badge,
    };

    if (!supabase) {
      const db = readLocalDb();
      const idx = db.products.findIndex((p) => p.id === id);
      db.products[idx] = updated;
      writeLocalDb(db);
      return updated;
    }

    const { error } = await supabase.from('products').update(productToRow(updated)).eq('id', id);
    if (error) throw new Error(error.message);
    return updated;
  },

  async duplicateProduct(id: string): Promise<Product | null> {
    const supabase = await getAuthedSupabase();
    let existing: Product | null = null;
    if (!supabase) {
      existing = readLocalDb().products.find((p) => p.id === id) || null;
    } else {
      const { data } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
      if (data) existing = rowToProduct(data as Record<string, unknown>);
    }

    if (!existing) return null;

    const copy: Product = {
      ...structuredClone(existing),
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: `${existing.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };

    if (!supabase) {
      const db = readLocalDb();
      db.products.unshift(copy);
      writeLocalDb(db);
      return copy;
    }

    const { error } = await supabase.from('products').insert(productToRow(copy));
    if (error) throw new Error(error.message);
    return copy;
  },

  async deleteProduct(id: string): Promise<boolean> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      db.products.splice(idx, 1);
      writeLocalDb(db);
      return true;
    }

    const { data: prod } = await supabase
      .from('products')
      .select('images')
      .eq('id', id)
      .maybeSingle();
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);

    if (Array.isArray(prod?.images)) {
      await removeUnusedStorageImages(supabase, prod.images as string[]);
    }
    return true;
  },

  async updateOrder(
    id: string,
    patch: { status?: OrderStatus; notes?: string },
  ): Promise<Order | null> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const idx = db.orders.findIndex((o) => o.id === id);
      if (idx === -1) return null;
      if (patch.status) db.orders[idx].status = patch.status;
      if (patch.notes !== undefined) db.orders[idx].notes = patch.notes;
      writeLocalDb(db);
      return db.orders[idx];
    }

    const updates: Record<string, unknown> = {};
    if (patch.status) updates.status = patch.status;
    if (patch.notes !== undefined) updates.notes = patch.notes;

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? rowToOrder(data as Record<string, unknown>) : null;
  },

  async deleteOrder(id: string): Promise<boolean> {
    const supabase = await getAuthedSupabase();
    if (!supabase) {
      const db = readLocalDb();
      const idx = db.orders.findIndex((o) => o.id === id);
      if (idx === -1) return false;
      db.orders.splice(idx, 1);
      writeLocalDb(db);
      return true;
    }

    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  },

  async updateSettings(incoming: Partial<StoreSettings>): Promise<StoreSettings> {
    const supabase = await getAuthedSupabase();
    const current = await this.getSettings();
    const updated: StoreSettings = {
      ...current,
      ...incoming,
      deliveryFeeCairo: Number(incoming.deliveryFeeCairo ?? current.deliveryFeeCairo),
      deliveryFeeGiza: Number(incoming.deliveryFeeGiza ?? current.deliveryFeeGiza),
      freeDeliveryThreshold: Number(
        incoming.freeDeliveryThreshold ?? current.freeDeliveryThreshold,
      ),
      adminPin: incoming.adminPin?.trim() ? incoming.adminPin.trim() : current.adminPin,
      theme: mergeThemeConfig({
        ...current.theme,
        ...(incoming.theme || {}),
        palette: {
          ...current.theme.palette,
          ...(incoming.theme?.palette || {}),
        },
      }),
    };

    if (!supabase) {
      const db = readLocalDb();
      db.settings = updated;
      writeLocalDb(db);
      return updated;
    }

    const { error } = await supabase.from('store_settings').upsert(settingsToRow(updated));
    if (error) throw new Error(error.message);
    return updated;
  },

  async uploadImage(file: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  }): Promise<string> {
    const supabase = await getAuthedSupabase();
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'].includes(ext)
      ? ext
      : '.jpg';
    const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`;

    if (!supabase) {
      fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
      fs.writeFileSync(path.join(LOCAL_UPLOADS_DIR, filename), file.buffer);
      return `/uploads/${filename}`;
    }

    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(filename, file.buffer, {
        contentType: file.mimetype || 'image/jpeg',
        upsert: false,
      });

    if (error) throw new Error(`Image upload failed: ${error.message}`);

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filename);
    return data.publicUrl;
  },
};
