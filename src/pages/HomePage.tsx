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
      {/* Hero Section (Split / Centered / Full Banner) */}
      <section
        className="border-b"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        {theme.heroLayout === 'banner' ? (
          <div className="relative min-h-[460px] lg:min-h-[540px] flex items-center">
            <img
              src={theme.heroImage || '/placeholders/hero.svg'}
              alt={`${settings.storeName} hero`}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/45" />
            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-white space-y-5">
              {settings.arabicName && (
                <p className="font-arabic text-2xl text-white/90">{settings.arabicName}</p>
              )}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08]">
                {settings.tagline}
              </h1>
              <p className="text-sm sm:text-base text-white/85 max-w-xl mx-auto leading-relaxed">
                {settings.subTagline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 text-white text-sm font-medium transition hover:opacity-92"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.heroCtaLabel || 'Shop All'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/collections"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white/95 text-[#222] text-sm font-medium transition hover:bg-white"
                  style={{ borderRadius: 'var(--brand-radius-btn)' }}
                >
                  {theme.heroSecondaryCtaLabel || 'Browse Collections'}
                </Link>
              </div>
            </div>
          </div>
        ) : theme.heroLayout === 'centered' ? (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 text-center space-y-8">
            <div className="space-y-4 max-w-2xl mx-auto">
              {settings.arabicName && (
                <p className="font-arabic text-2xl" style={{ color: 'var(--brand-primary)' }}>
                  {settings.arabicName}
                </p>
              )}
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.08]"
                style={{ color: 'var(--brand-text)' }}
              >
                {settings.tagline}
              </h1>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: 'var(--brand-text-muted)' }}
              >
                {settings.subTagline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 text-white text-sm font-medium transition hover:opacity-92"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.heroCtaLabel || 'Shop All'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/collections"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border text-sm font-medium transition hover:bg-[var(--brand-accent-light)]"
                  style={{
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.heroSecondaryCtaLabel || 'Browse Collections'}
                </Link>
              </div>
            </div>

            <div
              className="aspect-[16/9] overflow-hidden border"
              style={{
                backgroundColor: 'var(--brand-accent-light)',
                borderColor: 'var(--brand-border)',
                borderRadius: 'var(--brand-radius-card)',
              }}
            >
              <img
                src={theme.heroImage || '/placeholders/hero.svg'}
                alt={`${settings.storeName} collection`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        ) : (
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
                {settings.subTagline}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 text-white text-sm font-medium transition hover:opacity-92"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.heroCtaLabel || 'Shop All'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/collections"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white border text-sm font-medium transition hover:bg-[var(--brand-accent-light)]"
                  style={{
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.heroSecondaryCtaLabel || 'Browse Collections'}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                className="aspect-[16/10] overflow-hidden border"
                style={{
                  backgroundColor: 'var(--brand-accent-light)',
                  borderColor: 'var(--brand-border)',
                  borderRadius: 'var(--brand-radius-card)',
                }}
              >
                <img
                  src={theme.heroImage || '/placeholders/hero.svg'}
                  alt={`${settings.storeName} collection`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        )}

        {theme.showTrustBar && theme.trustBarItems.length > 0 && (
          <div className="border-t bg-white/75" style={{ borderColor: 'var(--brand-border)' }}>
            <div
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs font-medium"
              style={{ color: 'var(--brand-text-muted)' }}
            >
              {theme.trustBarItems.slice(0, 4).map((item, idx) => (
                <div
                  key={idx}
                  className={idx > 0 ? 'md:border-l' : ''}
                  style={idx > 0 ? { borderColor: 'var(--brand-border)' } : undefined}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Shop by Category */}
      {theme.showCollectionsOnHome && categories.length > 0 && (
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <Link
                  key={cat.id}
                  to={`/collections/${cat.slug}`}
                  className="group text-left overflow-hidden bg-white border transition hover:shadow-xs"
                  style={{
                    borderColor: 'var(--brand-border)',
                    borderRadius: 'var(--brand-radius-card)',
                  }}
                >
                  <div
                    className="aspect-square overflow-hidden"
                    style={{ backgroundColor: 'var(--brand-surface)' }}
                  >
                    <img
                      src={cat.image || '/placeholders/collection.svg'}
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
                      {count} {count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Arrivals */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Featured
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold mt-0.5"
              style={{ color: 'var(--brand-text)' }}
            >
              Popular Picks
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

      {/* Customizable Promo Banner */}
      {theme.showPromoBanner && (
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 pb-16">
          <div
            className="border overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
              borderRadius: 'var(--brand-radius-card)',
            }}
          >
            <div className="md:col-span-7 p-8 sm:p-12 space-y-4">
              <p
                className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                style={{ color: 'var(--brand-primary)' }}
              >
                {theme.promoEyebrow || 'Featured Offer'}
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold leading-tight"
                style={{ color: 'var(--brand-text)' }}
              >
                {theme.promoTitle || `Under ${theme.promoPriceCap} ${settings.currency}`}
              </h2>
              <p
                className="text-sm leading-relaxed max-w-lg"
                style={{ color: 'var(--brand-text-muted)' }}
              >
                {theme.promoDescription}
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <Link
                  to={theme.promoPriceCap > 0 ? '/shop?filter=under-500' : '/shop'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-xs uppercase tracking-wider font-semibold transition hover:opacity-92"
                  style={{
                    backgroundColor: 'var(--brand-text)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
                >
                  {theme.promoButtonLabel || 'Shop Offer'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border text-xs uppercase tracking-wider font-semibold transition hover:bg-[var(--brand-accent-light)]"
                  style={{
                    borderColor: 'var(--brand-border)',
                    color: 'var(--brand-primary)',
                    borderRadius: 'var(--brand-radius-btn)',
                  }}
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
                src={theme.promoImage || '/placeholders/collection.svg'}
                alt={theme.promoTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Brief Social Strip */}
      {settings.instagramUrl && (
        <section className="border-t bg-white" style={{ borderColor: 'var(--brand-border)' }}>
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
              Follow {settings.instagramHandle} on Instagram for updates and new arrivals.
            </p>
            <div className="pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 border text-xs uppercase tracking-wider font-semibold transition hover:bg-[var(--brand-accent-light)]"
                style={{
                  backgroundColor: 'var(--brand-bg)',
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-primary)',
                  borderRadius: 'var(--brand-radius-btn)',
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
