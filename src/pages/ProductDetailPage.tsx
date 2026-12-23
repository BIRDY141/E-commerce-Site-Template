import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings, products, categoryMap, addToCart } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const category = product ? categoryMap.get(product.categoryId) : undefined;

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImage(0);
      setSelectedSize(product.sizes[0] || 'Free Size');
      setSelectedColor(product.colors[0]?.name || 'Default');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.categoryId === product.categoryId,
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.categoryId !== product.categoryId,
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  if (!settings) return null;

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#3F2B2F]">Item not found</h1>
        <p className="text-sm text-[#7A5E64]">
          This item may no longer be available.
        </p>
        <Link
          to="/shop"
          className="inline-block px-5 py-2.5 rounded-lg bg-[#A65E6E] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleAddToBag = () => {
    if (!product.inStock) return;
    addToCart({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: true,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#8D7177] mb-6 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#3F2B2F]">
          Shop
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/collections/${category.slug}`} className="hover:text-[#3F2B2F]">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F9F3F0] border border-[#EFE0E4]">
            <img
              src={product.images[selectedImage] || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-md bg-white/95 text-[#8F4F5D] text-xs font-semibold">
                {product.badge}
              </span>
            )}
            {discount > 0 && (
              <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-md bg-[#A65E6E] text-white text-xs font-semibold">
                -{discount}%
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                    idx === selectedImage
                      ? 'border-[#A65E6E]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Purchase Box */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#EFE0E4] pb-6">
            {category && (
              <Link
                to={`/collections/${category.slug}`}
                className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold hover:underline"
              >
                {category.name}
              </Link>
            )}
            <h1 className="font-display text-4xl sm:text-[44px] font-semibold text-[#3F2B2F] leading-tight">
              {product.name}
            </h1>
            {product.arabicName && (
              <p className="font-arabic text-xl text-[#8F616B]">{product.arabicName}</p>
            )}

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-semibold text-[#3F2B2F]">
                {product.price.toLocaleString()} {settings.currency}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-base text-[#B09399] line-through">
                  {product.compareAtPrice.toLocaleString()} {settings.currency}
                </span>
              )}
              {!product.inStock && (
                <span className="px-2.5 py-0.5 rounded bg-[#F4E3E7] text-[#8F4F5D] text-xs font-medium">
                  Sold Out
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#664D52]">
            {product.description}
          </p>

          {product.fabric && (
            <div className="text-xs sm:text-sm text-[#6E5359] bg-[#FDF5F6] border border-[#EFE0E4] rounded-xl px-4 py-3">
              <span className="font-semibold text-[#3F2B2F]">Fabric: </span>
              {product.fabric}
            </div>
          )}

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs uppercase tracking-wider font-medium text-[#7D5E65]">
                Color: <span className="text-[#3F2B2F] font-semibold">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'border-[#A65E6E] bg-[#FCEEEF] text-[#3F2B2F]'
                          : 'border-[#EAD8DC] bg-white text-[#6E5359] hover:border-[#CFA0AC]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-medium text-[#7D5E65]">
                  Size
                </span>
                <Link to="/about" className="text-xs text-[#A65E6E] hover:underline font-medium">
                  Sizing Guide
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'border-[#A65E6E] bg-[#A65E6E] text-white'
                          : 'border-[#EAD8DC] bg-white text-[#5C4347] hover:border-[#CFA0AC]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-[#E7D4D9] bg-white px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-md hover:bg-[#FCEEEF] flex items-center justify-center text-[#5C4347] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-semibold text-[#3F2B2F]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-md hover:bg-[#FCEEEF] flex items-center justify-center text-[#5C4347] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAddToBag}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  !product.inStock
                    ? 'bg-[#E9DCE0] text-[#9A8186] cursor-not-allowed'
                    : addedFeedback
                      ? 'bg-[#5B8767] text-white'
                      : 'bg-[#A65E6E] hover:bg-[#8F4D5C] text-white'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to Bag
                  </>
                ) : !product.inStock ? (
                  'Sold Out'
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Bag · {(product.price * quantity).toLocaleString()} {settings.currency}
                  </>
                )}
              </button>
            </div>

            {product.inStock && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full py-3 rounded-lg border border-[#3F2B2F] text-[#3F2B2F] hover:bg-[#3F2B2F] hover:text-white text-sm font-semibold transition cursor-pointer"
              >
                Buy It Now — Cash on Delivery
              </button>
            )}
          </div>

          {/* Delivery Info Box */}
          <div className="rounded-xl border border-[#EFE0E4] bg-white p-4 space-y-2 text-xs text-[#6E5359]">
            <div className="flex items-center gap-2 font-semibold text-[#3F2B2F]">
              <Truck className="w-4 h-4 text-[#A65E6E]" />
              <span>Cairo &amp; Giza Delivery ({settings.deliveryFeeCairo} {settings.currency})</span>
            </div>
            <p>{settings.deliveryNote}. Payment on delivery in cash.</p>
            {settings.freeDeliveryThreshold > 0 && (
              <p className="text-[#8F4D5C] font-medium">
                Free delivery on orders above {settings.freeDeliveryThreshold.toLocaleString()}{' '}
                {settings.currency}.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#EFE0E4]">
          <h2 className="font-display text-3xl font-semibold text-[#3F2B2F] mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                category={categoryMap.get(rel.categoryId)}
                currency={settings.currency}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
