import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { InstagramIcon } from '../components/InstagramIcon';

export function HomePage() {
  const { settings, categories, products, categoryMap } = useStore();
  if (!settings) return null;

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts =
    featuredProducts.length >= 4 ? featuredProducts : products.slice(0, 4);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="bg-[#FDF5F6] border-b border-[#EFE0E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <p className="font-arabic text-2xl text-[#A65E6E]">{settings.arabicName}</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#3F2B2F] leading-[1.08]">
              {settings.tagline}
            </h1>
            <p className="text-sm sm:text-base text-[#6E5359] leading-relaxed max-w-md mx-auto lg:mx-0">
              {settings.subTagline}. Soft winter velvet, double-faced Heidi fleece, and everyday
              cotton sets delivered across Cairo &amp; Giza.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-sm font-medium transition"
              >
                Shop All Homewear
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-[#FCEEEF] border border-[#E6CCD3] text-[#7D4B57] text-sm font-medium transition"
              >
                Browse Collections
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F5ECE8] border border-[#EED7DD]">
              <img
                src="https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/hero-flatlay.jpg"
                alt="Hawaa Homewear collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#EFE0E4] bg-white/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs text-[#785A60] font-medium">
            <div>Cairo &amp; Giza Delivery</div>
            <div className="md:border-l border-[#EFE0E4]">Cash on Delivery</div>
            <div className="md:border-l border-[#EFE0E4]">2–3 Working Days</div>
            <div className="md:border-l border-[#EFE0E4]">Free Size &amp; Plus Size (85–120 kg)</div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
              Collections
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3F2B2F] mt-0.5">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs font-semibold uppercase tracking-wider text-[#A65E6E] hover:text-[#3F2B2F] inline-flex items-center gap-1"
          >
            All Collections
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/collections/${cat.slug}`}
                className="group text-left rounded-xl overflow-hidden bg-white border border-[#EFE0E4] hover:border-[#D7AEBA] transition"
              >
                <div className="aspect-square overflow-hidden bg-[#F9F3F0]">
                  <img
                    src={cat.image || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-104 transition duration-500"
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm text-[#3F2B2F] leading-snug">{cat.name}</h3>
                  {cat.arabicName && (
                    <p className="font-arabic text-sm text-[#9C6270] leading-tight mt-0.5">
                      {cat.arabicName}
                    </p>
                  )}
                  <p className="text-[11px] text-[#9A7E84] mt-1">
                    {count} {count === 1 ? 'piece' : 'pieces'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Arrivals */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
              Selected Pieces
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3F2B2F] mt-0.5">
              Season Favorites
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-wider text-[#A65E6E] hover:text-[#3F2B2F] inline-flex items-center gap-1"
          >
            View All ({products.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categoryMap.get(product.categoryId)}
              currency={settings.currency}
            />
          ))}
        </div>
      </section>

      {/* Editorial Under 500 EGP Split Banner */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 pb-16">
        <div className="rounded-2xl bg-[#FDF5F6] border border-[#EFE0E4] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-7 p-8 sm:p-12 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
              Everyday Edit
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3F2B2F] leading-tight">
              Homewear Sets Under 500 {settings.currency}
            </h2>
            <p className="text-sm text-[#6E5359] leading-relaxed max-w-lg">
              Explore our signature velvet, double-faced Heidi fleece, and cotton-lycra two-piece
              sets priced under 500 {settings.currency}.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/shop?filter=under-500"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#3F2B2F] hover:bg-[#2B1D20] text-white text-xs uppercase tracking-wider font-semibold transition"
              >
                Shop Under 500 {settings.currency}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#FCEEEF] border border-[#E7CFD6] text-xs uppercase tracking-wider font-semibold text-[#7D4B57] transition"
              >
                Fabric &amp; Sizing Guide
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 h-64 md:h-full bg-[#F5ECE8]">
            <img
              src="https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-bows.jpg"
              alt="Ribbon Print Heidi Fleece Set"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Brief Brand Strip */}
      <section className="border-t border-[#EFE0E4] bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-3">
          <p className="font-arabic text-2xl text-[#A65E6E]">{settings.arabicName}</p>
          <p className="text-sm text-[#6E5359] max-w-xl mx-auto leading-relaxed">
            Follow {settings.instagramHandle} on Instagram for new seasonal drops, restocks, and
            styling flat-lays.
          </p>
          <div className="pt-1">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E2BEC7] bg-[#FFFCFA] hover:bg-[#FCEEEF] text-xs uppercase tracking-wider font-semibold text-[#7D4B57] transition"
            >
              <InstagramIcon className="w-4 h-4" />
              {settings.instagramHandle}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
