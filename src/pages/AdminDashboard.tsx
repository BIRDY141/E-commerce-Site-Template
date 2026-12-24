import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  Lock,
  LogOut,
  Package,
  Palette,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { Category, Order, OrderStatus, Product, StoreSettings } from '../types';
import { api, getAdminToken, setAdminToken } from '../lib/api';
import { HawaaLogo } from '../components/HawaaLogo';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { CategoryFormModal } from '../components/admin/CategoryFormModal';
import { ThemeSettingsPanel } from '../components/admin/ThemeSettingsPanel';
import { mergeThemeConfig } from '../lib/theme';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'appearance' | 'settings';

const ORDER_STATUS_STYLES: Record<OrderStatus, { label: string; bg: string; text: string }> = {
  new: { label: 'New', bg: 'bg-[#FCEEEF]', text: 'text-[#9A495C]' },
  confirmed: { label: 'Confirmed', bg: 'bg-[#EEF2FF]', text: 'text-[#4B588E]' },
  delivering: { label: 'Out for Delivery', bg: 'bg-[#FFF5E6]', text: 'text-[#9B6321]' },
  delivered: { label: 'Delivered', bg: 'bg-[#ECF6EF]', text: 'text-[#3B734D]' },
  cancelled: { label: 'Cancelled', bg: 'bg-[#F4F0F1]', text: 'text-[#806C70]' },
};

export function AdminDashboard() {
  const [authed, setAuthed] = useState(Boolean(getAdminToken()));
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toast, setToast] = useState('');

  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [settingsDraft, setSettingsDraft] = useState<StoreSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(''), 2600);
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminDashboard();
      const normalizedSettings = {
        ...data.settings,
        theme: mergeThemeConfig(data.settings.theme),
      };
      setSettings(normalizedSettings);
      setSettingsDraft(normalizedSettings);
      setCategories(data.categories);
      setProducts(data.products);
      setOrders(data.orders);
      setAuthed(true);
    } catch {
      setAdminToken(null);
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authed) {
      loadDashboard();
    }
  }, [authed]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const { token } = await api.adminLogin(pinInput);
      setAdminToken(token);
      setPinInput('');
      setAuthed(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid passcode');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAuthed(false);
  };

  const categoryMap = useMemo(() => {
    const m = new Map<string, Category>();
    categories.forEach((c) => m.set(c.id, c));
    return m;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.categoryId !== productCatFilter) return false;
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.arabicName && p.arabicName.toLowerCase().includes(q)) ||
          p.fabric.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, productCatFilter, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const handleToggleStock = async (product: Product) => {
    await api.updateProduct(product.id, { inStock: !product.inStock });
    await loadDashboard();
    showToast(product.inStock ? 'Marked as Sold Out' : 'Marked as In Stock');
  };

  const handleDuplicateProduct = async (product: Product) => {
    await api.duplicateProduct(product.id);
    await loadDashboard();
    showToast(`Duplicated "${product.name}"`);
  };

  const handleDeleteProduct = async (product: Product) => {
    await api.deleteProduct(product.id);
    setConfirmDeleteId(null);
    await loadDashboard();
    showToast('Product deleted');
  };

  const handleDeleteCategory = async (category: Category) => {
    await api.deleteCategory(category.id);
    setConfirmDeleteId(null);
    await loadDashboard();
    showToast('Category deleted');
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    await api.updateOrder(orderId, { status });
    await loadDashboard();
    showToast(`Order marked ${ORDER_STATUS_STYLES[status].label}`);
  };

  const handleDeleteOrder = async (order: Order) => {
    await api.deleteOrder(order.id);
    setConfirmDeleteId(null);
    await loadDashboard();
    showToast('Order deleted');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await api.updateSettings(settingsDraft);
      setAdminToken(res.token);
      setSettings(res.settings);
      setSettingsDraft(res.settings);
      showToast('Settings saved');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#FDF5F6] flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white border border-[#EFE0E4] shadow-lg p-8 text-center space-y-6">
          <div className="flex justify-center">
            <HawaaLogo size="lg" showWordmark={false} />
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-3xl font-semibold text-[#3F2B2F]">Store Admin</h1>
            <p className="text-xs text-[#866A70]">Sign in to manage Hawaa Homewear</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5 text-left">
            {loginError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 text-center">
                {loginError}
              </div>
            )}

            <div className="relative">
              <Lock className="w-4 h-4 text-[#B5929A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Passcode"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#E8D5DA] bg-[#FFFCFA] text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white font-semibold text-sm transition cursor-pointer"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-2 border-t border-[#F3E5E8]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8F4D5C] hover:text-[#3F2B2F]"
            >
              ← Return to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;
  const currency = settings?.currency || 'EGP';

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutGrid; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'products', label: 'Products', icon: Package, badge: products.length },
    { id: 'categories', label: 'Categories', icon: FolderOpen, badge: categories.length },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: newOrdersCount || undefined },
    { id: 'appearance', label: 'Theme & Events', icon: Palette },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FFFCFA] text-[#3F2B2F] flex flex-col lg:flex-row">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#3F2B2F] text-white text-xs font-medium shadow-lg flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#F2BAC7]" />
          {toast}
        </div>
      )}

      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#EFE0E4] flex flex-col shrink-0">
        <div className="p-5 flex items-center justify-between lg:border-b border-[#F2E3E7]">
          <Link to="/">
            <HawaaLogo
              size="sm"
              storeName={settings?.storeName}
              arabicName={settings?.arabicName}
              subtitle={settings?.theme?.storeSubtitle}
              logoUrl={settings?.theme?.logoUrl}
              iconStyle={settings?.theme?.logoIconStyle}
              seasonalTheme={settings?.theme?.seasonalTheme}
            />
          </Link>
          <span className="px-2 py-0.5 rounded bg-[#FCEEEF] text-[10px] font-semibold uppercase tracking-wider text-[#9A5262]">
            Admin
          </span>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto lg:flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#FCEEEF] text-[#8F4D5C]'
                    : 'text-[#6E5359] hover:bg-[#FDF6F7]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.id === 'orders'
                        ? 'bg-[#A65E6E] text-white'
                        : 'bg-white text-[#8E5D68] border border-[#ECCFD7]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-1.5 p-4 border-t border-[#F2E3E7]">
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] text-[#8F4D5C] text-xs font-semibold transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[#876C72] hover:text-[#3F2B2F] text-xs font-medium cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#3F2B2F]">
              {tab === 'overview' && 'Store Overview'}
              {tab === 'products' && 'Products'}
              {tab === 'categories' && 'Categories'}
              {tab === 'orders' && 'Orders'}
              {tab === 'appearance' && 'Theme, Branding & Events'}
              {tab === 'settings' && 'Store Settings'}
            </h1>
            <p className="text-xs text-[#876C72] mt-0.5">
              {tab === 'overview' && 'Summary of catalog inventory and incoming customer orders.'}
              {tab === 'products' && 'Add new items, upload photos, adjust pricing, or update stock.'}
              {tab === 'categories' && 'Manage store categories and collection cover photos.'}
              {tab === 'orders' && 'Review Cairo & Giza orders and update delivery progress.'}
              {tab === 'appearance' && 'Customize store name, logo, color palette, banners, and seasonal event themes.'}
              {tab === 'settings' && 'Update store details, delivery fees, currency, social links, and passcode.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setEditingCategory(null);
                setCategoryModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#FCEEEF] border border-[#E7CFD6] text-[#844B58] text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Category
            </button>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
          </div>
        </div>

        {loading && !settings ? (
          <div className="py-20 text-center text-sm text-[#9A6A74]">Loading...</div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-xl bg-white border border-[#EFE0E4] p-5">
                    <p className="text-xs font-medium text-[#8D7177]">Products</p>
                    <p className="font-display text-4xl font-semibold text-[#3F2B2F] mt-1">
                      {products.length}
                    </p>
                    <button
                      onClick={() => setTab('products')}
                      className="text-xs font-medium text-[#A65E6E] mt-2 hover:underline cursor-pointer"
                    >
                      Manage products →
                    </button>
                  </div>

                  <div className="rounded-xl bg-white border border-[#EFE0E4] p-5">
                    <p className="text-xs font-medium text-[#8D7177]">Categories</p>
                    <p className="font-display text-4xl font-semibold text-[#3F2B2F] mt-1">
                      {categories.length}
                    </p>
                    <button
                      onClick={() => setTab('categories')}
                      className="text-xs font-medium text-[#A65E6E] mt-2 hover:underline cursor-pointer"
                    >
                      Manage categories →
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#FCEEEF]/60 border border-[#EBCED6] p-5">
                    <p className="text-xs font-medium text-[#9A5262]">New Orders</p>
                    <p className="font-display text-4xl font-semibold text-[#8F4D5C] mt-1">
                      {newOrdersCount}
                    </p>
                    <button
                      onClick={() => setTab('orders')}
                      className="text-xs font-medium text-[#A65E6E] mt-2 hover:underline cursor-pointer"
                    >
                      View orders →
                    </button>
                  </div>

                  <div className="rounded-xl bg-white border border-[#EFE0E4] p-5">
                    <p className="text-xs font-medium text-[#8D7177]">Sold Out</p>
                    <p className="font-display text-4xl font-semibold text-[#3F2B2F] mt-1">
                      {outOfStockCount}
                    </p>
                    <p className="text-xs text-[#9A7A81] mt-2">
                      {outOfStockCount === 0 ? 'All items available' : 'Out of stock'}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#EFE0E4] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
                      Latest Orders
                    </h2>
                    {orders.length > 0 && (
                      <button
                        onClick={() => setTab('orders')}
                        className="text-xs font-medium text-[#A65E6E] hover:underline cursor-pointer"
                      >
                        View all ({orders.length})
                      </button>
                    )}
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-sm text-[#8D7177] py-6 text-center">
                      No orders placed yet. Incoming orders from customers will appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F4E6EA]">
                      {orders.slice(0, 5).map((order) => {
                        const st = ORDER_STATUS_STYLES[order.status];
                        return (
                          <div
                            key={order.id}
                            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-[#3F2B2F]">
                                  {order.orderNumber}
                                </span>
                                <span className="text-sm text-[#664D52]">{order.customerName}</span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${st.bg} ${st.text}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                              <p className="text-xs text-[#8D7177] mt-0.5">
                                {order.city}, {order.area} · {order.items.length} item(s)
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-[#3F2B2F]">
                              {order.total.toLocaleString()} {currency}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'products' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#B5929A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products..."
                      className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E8D5DA] text-sm text-[#5C4347] focus:outline-none focus:border-[#A65E6E]"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  {filteredProducts.map((product) => {
                    const cat = categoryMap.get(product.categoryId);
                    const confirming = confirmDeleteId === product.id;
                    return (
                      <div
                        key={product.id}
                        className="rounded-xl bg-white border border-[#EFE0E4] p-3.5 flex flex-col sm:flex-row sm:items-center gap-4"
                      >
                        <img
                          src={product.images[0] || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
                          alt={product.name}
                          className="w-18 h-22 rounded-lg object-cover bg-[#F9F3F0] shrink-0"
                        />

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#FCEEEF] text-[#8F4D5C] text-[11px] font-medium">
                              {cat?.name || 'Uncategorized'}
                            </span>
                            {product.badge && (
                              <span className="px-2 py-0.5 rounded bg-[#F7F2EF] text-[#7D6368] text-[11px]">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <h3 className="font-semibold text-sm text-[#3F2B2F] truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-[#876C72]">
                            {product.fabric} · {product.sizes.join(', ')}
                          </p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-semibold text-[#3F2B2F]">
                              {product.price.toLocaleString()} {currency}
                            </span>
                            {product.compareAtPrice && (
                              <span className="text-xs text-[#B09399] line-through">
                                {product.compareAtPrice.toLocaleString()} {currency}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <button
                            onClick={() => handleToggleStock(product)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                              product.inStock
                                ? 'bg-[#ECF6EF] text-[#3B734D] hover:bg-[#DDF0E2]'
                                : 'bg-[#F5E4E7] text-[#9A495C] hover:bg-[#EDD2D7]'
                            }`}
                          >
                            {product.inStock ? 'In Stock' : 'Sold Out'}
                          </button>

                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setProductModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] text-[#8F4D5C] text-xs font-medium cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          <button
                            onClick={() => handleDuplicateProduct(product)}
                            title="Duplicate"
                            className="p-2 rounded-lg border border-[#E8D5DA] hover:bg-[#FCEEEF] text-[#7A5E64] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {confirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteProduct(product)}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg border border-[#E8D5DA] text-xs text-[#6E5359] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(product.id)}
                              title="Delete"
                              className="p-2 rounded-lg border border-[#E8D5DA] hover:bg-red-50 text-[#7A5E64] hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {filteredProducts.length === 0 && (
                    <div className="rounded-xl bg-white border border-[#EFE0E4] p-12 text-center text-sm text-[#8D7177]">
                      No products found.
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'categories' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  const confirming = confirmDeleteId === cat.id;
                  return (
                    <div
                      key={cat.id}
                      className="rounded-xl bg-white border border-[#EFE0E4] overflow-hidden flex flex-col"
                    >
                      <div className="h-38 bg-[#F9F3F0] overflow-hidden relative">
                        <img
                          src={cat.image || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded bg-white/95 text-xs font-medium text-[#3F2B2F]">
                          {count} {count === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-semibold text-sm text-[#3F2B2F]">{cat.name}</h3>
                            {cat.arabicName && (
                              <span className="font-arabic text-base text-[#A65E6E]">
                                {cat.arabicName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#866A70] mt-1 line-clamp-2">
                            {cat.description || 'No description'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-[#F6EAED]">
                          <button
                            onClick={() => {
                              setEditingCategory(cat);
                              setCategoryModalOpen(true);
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] text-[#8F4D5C] text-xs font-medium cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          {confirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => handleDeleteCategory(cat)}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg border border-[#E8D5DA] text-xs text-[#6E5359] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(cat.id)}
                              className="p-1.5 rounded-lg border border-[#E8D5DA] hover:bg-red-50 text-[#7A5E64] hover:text-red-600 cursor-pointer"
                              title="Delete category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'new', 'confirmed', 'delivering', 'delivered', 'cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          orderStatusFilter === st
                            ? 'bg-[#3F2B2F] text-white'
                            : 'bg-white border border-[#E8D5DA] text-[#6E5459] hover:border-[#CFA0AC]'
                        }`}
                      >
                        {st === 'all' ? `All (${orders.length})` : ORDER_STATUS_STYLES[st].label}
                      </button>
                    ),
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-xl bg-white border border-[#EFE0E4] p-12 text-center text-sm text-[#8D7177]">
                    No orders to display.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map((order) => {
                      const st = ORDER_STATUS_STYLES[order.status];
                      const confirming = confirmDeleteId === order.id;
                      return (
                        <div
                          key={order.id}
                          className="rounded-xl bg-white border border-[#EFE0E4] p-5 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4E6EA]">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2.5">
                                <span className="font-display text-2xl font-semibold text-[#3F2B2F]">
                                  {order.orderNumber}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-medium ${st.bg} ${st.text}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                              <p className="text-xs text-[#8D7177]">
                                {new Date(order.createdAt).toLocaleString()}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E8D5DA] bg-[#FFFCFA] text-xs font-medium text-[#3F2B2F] focus:outline-none focus:border-[#A65E6E]"
                              >
                                <option value="new">New</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="delivering">Out for Delivery</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>

                              {confirming ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    onClick={() => handleDeleteOrder(order)}
                                    className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1.5 rounded-lg border border-[#E8D5DA] text-xs text-[#6E5359] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setConfirmDeleteId(order.id)}
                                  className="p-2 rounded-lg border border-[#E8D5DA] hover:bg-red-50 text-[#8D7177] hover:text-red-600 cursor-pointer"
                                  title="Delete order"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-1">
                              <p className="font-semibold text-[#3F2B2F]">{order.customerName}</p>
                              <a
                                href={`tel:${order.phone}`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A65E6E] hover:underline"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {order.phone}
                              </a>
                              <p className="text-xs text-[#664D52]">
                                <strong>
                                  {order.city}, {order.area}
                                </strong>{' '}
                                — {order.address}
                              </p>
                              {order.notes && (
                                <p className="text-xs text-[#8F4D5C] bg-[#FCEEEF] px-2.5 py-1 rounded inline-block mt-1">
                                  Note: {order.notes}
                                </p>
                              )}
                            </div>

                            <div className="space-y-2">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 text-xs">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-10 h-12 rounded object-cover bg-[#F9F3F0]"
                                  />
                                  <div className="flex-1">
                                    <p className="font-semibold text-[#3F2B2F]">{item.name}</p>
                                    <p className="text-[#8D7177]">
                                      {item.size} · {item.color} · Qty {item.quantity}
                                    </p>
                                  </div>
                                  <span className="font-semibold text-[#3F2B2F]">
                                    {(item.price * item.quantity).toLocaleString()} {currency}
                                  </span>
                                </div>
                              ))}
                              <div className="pt-2 border-t border-[#F4E6EA] flex justify-between text-xs font-semibold text-[#3F2B2F]">
                                <span>
                                  Total (incl. {order.deliveryFee} {currency} delivery)
                                </span>
                                <span>
                                  {order.total.toLocaleString()} {currency}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'appearance' && settingsDraft && (
              <ThemeSettingsPanel
                draft={settingsDraft}
                saving={savingSettings}
                onChange={setSettingsDraft}
                onSave={handleSaveSettings}
              />
            )}

            {tab === 'settings' && settingsDraft && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-xl bg-white border border-[#EFE0E4] p-6 sm:p-8 space-y-5 max-w-3xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Hero Headline
                    </label>
                    <input
                      value={settingsDraft.tagline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Sub-Headline
                    </label>
                    <input
                      value={settingsDraft.subTagline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, subTagline: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                    Top Announcement Bar
                  </label>
                  <input
                    value={settingsDraft.announcement}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, announcement: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Cairo Delivery ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settingsDraft.deliveryFeeCairo}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          deliveryFeeCairo: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Giza Delivery ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settingsDraft.deliveryFeeGiza}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          deliveryFeeGiza: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Free Delivery Above ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settingsDraft.freeDeliveryThreshold}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          freeDeliveryThreshold: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Currency
                    </label>
                    <input
                      value={settingsDraft.currency}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, currency: e.target.value })
                      }
                      placeholder="EGP"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Instagram Handle
                    </label>
                    <input
                      value={settingsDraft.instagramHandle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })
                      }
                      placeholder="@your_store"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Instagram URL
                    </label>
                    <input
                      value={settingsDraft.instagramUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                      }
                      placeholder="https://instagram.com/..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                    Delivery Note
                  </label>
                  <input
                    value={settingsDraft.deliveryNote}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, deliveryNote: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      WhatsApp Number (with country code, e.g. 2010XXXXXXXX)
                    </label>
                    <input
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                      }
                      placeholder="2010XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                      Admin Passcode
                    </label>
                    <input
                      type="password"
                      value={settingsDraft.adminPin}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, adminPin: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-6 py-2.5 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-sm font-semibold transition cursor-pointer"
                  >
                    {savingSettings ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </main>

      <ProductFormModal
        open={productModalOpen}
        editingProduct={editingProduct}
        categories={categories}
        currency={currency}
        onClose={() => setProductModalOpen(false)}
        onSaved={() => {
          loadDashboard();
          showToast(editingProduct ? 'Product updated' : 'Product added');
        }}
      />

      <CategoryFormModal
        open={categoryModalOpen}
        editingCategory={editingCategory}
        onClose={() => setCategoryModalOpen(false)}
        onSaved={() => {
          loadDashboard();
          showToast(editingCategory ? 'Category updated' : 'Category created');
        }}
      />
    </div>
  );
}
