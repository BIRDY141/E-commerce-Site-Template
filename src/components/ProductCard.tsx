import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { Category, Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  category?: Category;
  currency: string;
}

export function ProductCard({ product, category, currency }: ProductCardProps) {
  const { addToCart } = useStore();
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart({
      product,
      size: product.sizes[0] || 'Free Size',
      color: product.colors[0]?.name || 'Default',
      quantity: 1,
      openDrawer: true,
    });
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group rounded-xl bg-white border border-[#EFE0E4] hover:border-[#D7AEBA] overflow-hidden transition flex flex-col"
    >
      <div className="relative aspect-[3/4] overflow-hidden" style={{ backgroundColor: 'var(--brand-surface)' }}>
        <img
          src={product.images[0] || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-103 transition duration-500 ${
            !product.inStock ? 'opacity-60' : ''
          }`}
        />
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
          {product.badge ? (
            <span className="px-2.5 py-0.5 rounded-md bg-white/95 text-[#8F4F5D] text-[11px] font-medium">
              {product.badge}
            </span>
          ) : (
            <span />
          )}
          {!product.inStock ? (
            <span className="px-2.5 py-0.5 rounded-md bg-[#3F2B2F]/85 text-white text-[11px] font-medium">
              Sold Out
            </span>
          ) : hasDiscount ? (
            <span
              className="px-2 py-0.5 rounded-md text-white text-[11px] font-medium"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Sale
            </span>
          ) : null}
        </div>

        {product.inStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute bottom-2.5 left-2.5 right-2.5 py-2 rounded-lg bg-white/95 hover:bg-[var(--brand-primary)] text-[var(--brand-text)] hover:text-white text-xs font-medium shadow-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-medium" style={{ color: 'var(--brand-primary)' }}>
            {category?.name || 'Collection'}
          </p>
          <h3 className="font-display text-xl font-semibold text-[#3F2B2F] leading-snug mt-0.5 group-hover:text-[#8F4D5C] transition">
            {product.name}
          </h3>
          <p className="text-xs text-[#876C72] mt-1 line-clamp-1">{product.fabric}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F6EAED]">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[#3F2B2F]">
              {product.price.toLocaleString()} {currency}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#B09399] line-through">
                {product.compareAtPrice!.toLocaleString()}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
