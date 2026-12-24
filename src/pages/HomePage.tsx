import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { InstagramIcon } from '../components/InstagramIcon';

export function HomePage() {
  const { settings, categories, products, categoryMap } = useStore();
  if (!settings) return null;

  const theme = settings.theme;
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts =
    featuredProducts.length >= 4 ? featuredProducts : products.slice(0, 4);

  return (
    <div>
      {/* Editorial Hero */}
      <section
        className="border-b"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            {settings.arabicName && (
              <p className="font-arabic text-2xl" style={{ color: 'var(--brand-primary)' }}>
                {settings.arabicName}
              </p>
            )}
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08]"
              style={{ color: 'var(--brand-text)' }}
            >
              {settings.tagline}
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0"
              style={{ color: 'var(--brand-text-muted)' }}
            >
              {settings.subTagline}. {settings.deliveryNote}.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-medium transition hover:opacity-92"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                Shop All
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border text-sm font-medium transition hover:bg-[var(--brand-accent-light)]"
                style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-primary)' }}
              >
                Browse Collections
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              className="aspect-[16/10] rounded-2xl overflow-hidden border"
              style={{
                backgroundColor: 'var(--brand-accent-light)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <img
                src={theme.heroImage}
                alt={`${settings.storeName} collection`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div
          className="border-t bg-white/75"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <div
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs font-medium"
            style={{ color: 'var(--brand-text-muted)' }}
          >
            <div>Cairo &amp; Giza Delivery</div>
            <div className="md:border-l" style={{ borderColor: 'var(--brand-border)' }}>
              Cash on Delivery
            </div>
            <div className="md:border-l" style={{ borderColor: 'var(--brand-border)' }}>
              2–3 Working Days
            </div>
            <div className="md:border-l" style={{ borderColor: 'var(--brand-border)' }}>
              Free Size &amp; Plus Size
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Collections
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold mt-0.5"
              style={{ color: 'var(--brand-text)' }}
            >
              Shop by Category
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs font-semibold uppercase tracking-wider hover:opacity-80 inline-flex items-center gap-1"
            style={{ color: 'var(--brand-primary)' }}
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
                className="group text-left rounded-xl overflow-hidden bg-white border transition hover:shadow-xs"
                style={{ borderColor: 'var(--brand-border)' }}
              >
                <div
                  className="aspect-square overflow-hidden"
                  style={{ backgroundColor: 'var(--brand-surface)' }}
                >
                  <img
                    src={cat.image || theme.heroImage}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-104 transition duration-500"
                  />
                </div>
                <div className="p-3">
                  <h3
                    className="font-medium text-sm leading-snug"
                    style={{ color: 'var(--brand-text)' }}
                  >
                    {cat.name}
                  </h3>
                  {cat.arabicName && (
                    <p
                      className="font-arabic text-sm leading-tight mt-0.5"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      {cat.arabicName}
                    </p>
                  )}
                  <p className="text-[11px] mt-1" style={{ color: 'var(--brand-text-muted)' }}>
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
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Selected Pieces
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold mt-0.5"
              style={{ color: 'var(--brand-text)' }}
            >
              Season Favorites
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-wider hover:opacity-80 inline-flex items-center gap-1"
            style={{ color: 'var(--brand-primary)' }}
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

      {/* Editorial Promo Split Banner */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 pb-16">
        <div
          className="rounded-2xl border overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center"
          style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
        >
          <div className="md:col-span-7 p-8 sm:p-12 space-y-4">
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Everyday Edit
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold leading-tight"
              style={{ color: 'var(--brand-text)' }}
            >
              Favorites Under 500 {settings.currency}
            </h2>
            <p
              className="text-sm leading-relaxed max-w-lg"
              style={{ color: 'var(--brand-text-muted)' }}
            >
              Explore our signature seasonal picks priced under 500 {settings.currency}.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/shop?filter=under-500"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-xs uppercase tracking-wider font-semibold transition hover:opacity-92"
                style={{ backgroundColor: 'var(--brand-text)' }}
              >
                Shop Under 500 {settings.currency}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border text-xs uppercase tracking-wider font-semibold transition hover:bg-[var(--brand-accent-light)]"
                style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-primary)' }}
              >
                About {settings.storeName}
              </Link>
            </div>
          </div>

          <div
            className="md:col-span-5 h-64 md:h-full"
            style={{ backgroundColor: 'var(--brand-accent-light)' }}
          >
            <img
              src={theme.promoImage}
              alt={`${settings.storeName} featured`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Brief Social Strip */}
      {settings.instagramUrl && (
        <section
          className="border-t bg-white"
          style={{ borderColor: 'var(--brand-border)' }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-3">
            {settings.arabicName && (
              <p className="font-arabic text-2xl" style={{ color: 'var(--brand-primary)' }}>
                {settings.arabicName}
              </p>
            )}
            <p
              className="text-sm max-w-xl mx-auto leading-relaxed"
              style={{ color: 'var(--brand-text-muted)' }}
            >
              Follow {settings.instagramHandle} on Instagram for new seasonal drops and restocks.
            </p>
            <div className="pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-xs uppercase tracking-wider font-semibold transition hover:bg-[var(--brand-accent-light)]"
                style={{
                  backgroundColor: 'var(--brand-bg)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-primary)',
                }}
              >
                <InstagramIcon className="w-4 h-4" />
                {settings.instagramHandle}
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
