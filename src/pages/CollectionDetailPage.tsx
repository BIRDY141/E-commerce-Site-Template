import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings, categories, products } = useStore();
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');

  const category = useMemo(
    () => categories.find((c) => c.slug === slug || c.id === slug),
    [categories, slug],
  );

  const collectionProducts = useMemo(() => {
    if (!category) return [];
    const list = products.filter((p) => p.categoryId === category.id);
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, category, sortBy]);

  if (!settings) return null;

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#3F2B2F]">Collection not found</h1>
        <p className="text-sm text-[#7A5E64]">
          This category may have been moved or renamed.
        </p>
        <Link
          to="/collections"
          className="inline-block px-5 py-2.5 rounded-lg bg-[#A65E6E] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Browse All Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <nav className="text-xs text-[#8D7177] mb-5 flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <Link to="/collections" className="hover:text-[#3F2B2F]">
          Collections
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">{category.name}</span>
      </nav>

      <div className="rounded-2xl bg-[#FDF5F6] border border-[#EFE0E4] p-6 sm:p-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          {category.arabicName && (
            <p className="font-arabic text-2xl text-[#A65E6E]">{category.arabicName}</p>
          )}
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3F2B2F]">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-sm sm:text-base text-[#6E5359] leading-relaxed">
              {category.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-[#8D7177]">
            {collectionProducts.length}{' '}
            {collectionProducts.length === 1 ? 'piece' : 'pieces'}
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'price-asc' | 'price-desc')}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E8D5DA] text-sm text-[#5C4347] focus:outline-none focus:border-[#A65E6E]"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {collectionProducts.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#EFE0E4] p-14 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[#3F2B2F]">
            New pieces arriving soon
          </p>
          <p className="text-sm text-[#866A70]">
            There are currently no items listed in {category.name}.
          </p>
          <Link
            to="/shop"
            className="inline-block mt-2 px-5 py-2 rounded-lg bg-[#A65E6E] text-white text-xs font-semibold"
          >
            Explore All Homewear
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collectionProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={category}
              currency={settings.currency}
            />
          ))}
        </div>
      )}
    </div>
  );
}
