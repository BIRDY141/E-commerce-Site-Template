import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function ShopPage() {
  const { settings, categories, products, categoryMap } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategorySlug = searchParams.get('category') || 'all';
  const under500Only = searchParams.get('filter') === 'under-500';

  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeCategorySlug),
    [categories, activeCategorySlug],
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeCategory) {
      list = list.filter((p) => p.categoryId === activeCategory.id);
    }

    const cap = settings?.theme.promoPriceCap || 500;
    if (under500Only) {
      list = list.filter((p) => p.price < cap);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.arabicName && p.arabicName.toLowerCase().includes(q)) ||
          p.fabric.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, activeCategory, under500Only, inStockOnly, searchQuery, sortBy]);

  if (!settings) return null;

  const setFilter = (params: { category?: string; under500?: boolean }) => {
    const next = new URLSearchParams();
    if (params.category && params.category !== 'all') {
      next.set('category', params.category);
    }
    if (params.under500) {
      next.set('filter', 'under-500');
    }
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#8D7177] mb-5 flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">Shop</span>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="text-[#3F2B2F] font-medium">{activeCategory.name}</span>
          </>
        )}
      </nav>

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#EFE0E4]">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3F2B2F]">
            {under500Only
              ? `Under ${settings.theme.promoPriceCap || 500} ${settings.currency}`
              : activeCategory
                ? activeCategory.name
                : 'All Products'}
          </h1>
          <p className="text-sm text-[#7A5E64] mt-1">
            {activeCategory?.description ||
              `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? 'piece' : 'pieces'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#B5929A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sets, fabrics..."
              className="w-full sm:w-60 pl-9 pr-8 py-2 rounded-lg bg-white border border-[#E8D5DA] text-sm focus:outline-none focus:border-[#A65E6E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A7878E] hover:text-[#3F2B2F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-[#E8D5DA] text-xs font-medium text-[#5C4347] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#A65E6E]"
            />
            In Stock Only
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'price-asc' | 'price-desc')}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E8D5DA] text-sm text-[#5C4347] focus:outline-none focus:border-[#A65E6E]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Layout: Sidebar Categories on Desktop + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-7">
        <aside className="lg:col-span-3 space-y-6">
          <div>
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#3F2B2F] mb-3">
              Categories
            </h2>
            <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
              <button
                type="button"
                onClick={() => setFilter({ category: 'all', under500: false })}
                className={`text-left px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium shrink-0 transition cursor-pointer flex items-center justify-between ${
                  !activeCategory && !under500Only
                    ? 'bg-[#FCEEEF] text-[#8F4D5C] font-semibold'
                    : 'text-[#664D52] hover:bg-[#FDF5F6]'
                }`}
              >
                <span>All Products</span>
                <span className="text-xs text-[#9E7C84] ml-2">{products.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setFilter({ category: 'all', under500: true })}
                className={`text-left px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium shrink-0 transition cursor-pointer flex items-center justify-between ${
                  under500Only
                    ? 'bg-[#FCEEEF] text-[#8F4D5C] font-semibold'
                    : 'text-[#664D52] hover:bg-[#FDF5F6]'
                }`}
              >
                <span>Under {settings.theme.promoPriceCap || 500} {settings.currency}</span>
                <span className="text-xs text-[#9E7C84] ml-2">
                  {products.filter((p) => p.price < (settings.theme.promoPriceCap || 500)).length}
                </span>
              </button>

              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                const active = activeCategory?.id === cat.id && !under500Only;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilter({ category: cat.slug, under500: false })}
                    className={`text-left px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium shrink-0 transition cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-[#FCEEEF] text-[#8F4D5C] font-semibold'
                        : 'text-[#664D52] hover:bg-[#FDF5F6]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-[#9E7C84] ml-2">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#EFE0E4] p-14 text-center space-y-3">
              <p className="font-display text-2xl font-semibold text-[#3F2B2F]">
                No matching items
              </p>
              <p className="text-sm text-[#866A70]">
                Try clearing your filters or searching for another fabric.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchParams(new URLSearchParams());
                  setSearchQuery('');
                  setInStockOnly(false);
                }}
                className="mt-2 px-5 py-2 rounded-lg bg-[#A65E6E] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categoryMap.get(product.categoryId)}
                  currency={settings.currency}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
