import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Category, OrderItem, Product, StoreSettings } from '../types';
import { api } from '../lib/api';
import {
  FONT_PAIRINGS,
  RADIUS_VALUES,
  getEffectivePalette,
  mergeThemeConfig,
} from '../lib/theme';

const CART_KEY = 'hawaa_bag_v1';

interface StoreContextValue {
  settings: Omit<StoreSettings, 'adminPin'> | null;
  categories: Category[];
  products: Product[];
  categoryMap: Map<string, Category>;
  loading: boolean;
  refreshStore: () => Promise<void>;
  cart: OrderItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  totalBagItems: number;
  subtotal: number;
  addToCart: (params: {
    product: Product;
    size: string;
    color: string;
    quantity: number;
    openDrawer?: boolean;
  }) => void;
  updateQty: (index: number, delta: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Omit<StoreSettings, 'adminPin'> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState<OrderItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as OrderItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const refreshStore = useCallback(async () => {
    const data = await api.getStore();
    const mergedSettings = {
      ...data.settings,
      theme: mergeThemeConfig(data.settings.theme),
    };
    setSettings(mergedSettings);
    setCategories(data.categories);
    setProducts(data.products);
  }, []);

  useEffect(() => {
    if (!settings) return;
    const palette = getEffectivePalette(settings.theme);
    const fonts = FONT_PAIRINGS[settings.theme.fontPairing || 'editorial'] || FONT_PAIRINGS.editorial;
    const radii = RADIUS_VALUES[settings.theme.radiusStyle || 'soft'] || RADIUS_VALUES.soft;
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', palette.primary);
    root.style.setProperty('--brand-primary-hover', palette.primaryHover);
    root.style.setProperty('--brand-bg', palette.background);
    root.style.setProperty('--brand-surface', palette.surface);
    root.style.setProperty('--brand-accent-light', palette.accentLight);
    root.style.setProperty('--brand-border', palette.border);
    root.style.setProperty('--brand-text', palette.text);
    root.style.setProperty('--brand-text-muted', palette.textMuted);
    root.style.setProperty('--font-display', fonts.display);
    root.style.setProperty('--font-body', fonts.body);
    root.style.setProperty('--brand-radius-card', radii.card);
    root.style.setProperty('--brand-radius-btn', radii.button);

    const sub = settings.theme.storeSubtitle ? ` ${settings.theme.storeSubtitle}` : '';
    const ar = settings.arabicName ? ` | ${settings.arabicName}` : '';
    document.title = `${settings.storeName}${sub}${ar}`;
  }, [settings]);

  useEffect(() => {
    refreshStore().finally(() => setLoading(false));
  }, [refreshStore]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const totalBagItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const addToCart = useCallback(
    ({
      product,
      size,
      color,
      quantity,
      openDrawer = true,
    }: {
      product: Product;
      size: string;
      color: string;
      quantity: number;
      openDrawer?: boolean;
    }) => {
      if (!product.inStock) return;
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.color === color,
        );
        if (idx !== -1) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
          return copy;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity,
            size,
            color,
            image: product.images[0] || '/placeholders/product.svg',
          },
        ];
      });
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const updateQty = useCallback((index: number, delta: number) => {
    setCart((prev) => {
      const copy = [...prev];
      const nextQty = copy[index].quantity + delta;
      if (nextQty <= 0) {
        copy.splice(index, 1);
      } else {
        copy[index] = { ...copy[index], quantity: nextQty };
      }
      return copy;
    });
  }, []);

  const removeItem = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        products,
        categoryMap,
        loading,
        refreshStore,
        cart,
        cartOpen,
        setCartOpen,
        totalBagItems,
        subtotal,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
