import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SEASONAL_THEMES } from '../lib/theme';
import { HawaaLogo } from './HawaaLogo';
import { InstagramIcon } from './InstagramIcon';
import { CartDrawer } from './CartDrawer';
import { SeasonalDecor } from './SeasonalDecor';

export function StoreLayout() {
  const {
    settings,
    categories,
    loading,
    cart,
    cartOpen,
    setCartOpen,
    totalBagItems,
    updateQty,
    removeItem,
    clearCart,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  if (loading || !settings) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--brand-bg)' }}
      >
        <HawaaLogo size="lg" showWordmark={false} />
      </div>
    );
  }

  const theme = settings.theme;
  const seasonalMeta = SEASONAL_THEMES[theme.seasonalTheme || 'none'];
  const useSeasonalBanner =
    theme.seasonalTheme !== 'none' && theme.showSeasonalBanner && Boolean(seasonalMeta?.bannerText);

  const logoProps = {
    storeName: settings.storeName,
    arabicName: settings.arabicName,
    subtitle: theme.storeSubtitle,
    logoUrl: theme.logoUrl,
    iconStyle: theme.logoIconStyle,
    seasonalTheme: theme.seasonalTheme,
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition whitespace-nowrap ${
      isActive ? 'text-[var(--brand-primary)] font-semibold' : 'text-[var(--brand-text-muted)] hover:text-[var(--brand-primary)]'
    }`;

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{ backgroundColor: 'var(--brand-bg)', color: 'var(--brand-text)' }}
    >
      <SeasonalDecor theme={theme.seasonalTheme} />

      {theme.showAnnouncementBar && (
        <div
          className="border-b px-4 py-2 text-center text-xs tracking-wide font-medium relative z-40"
          style={
            useSeasonalBanner
              ? {
                  backgroundColor: seasonalMeta.bannerBg,
                  color: seasonalMeta.bannerTextColor,
                  borderColor: 'transparent',
                }
              : {
                  backgroundColor: 'var(--brand-accent-light)',
                  color: 'var(--brand-text)',
                  borderColor: 'var(--brand-border)',
                }
          }
        >
          {useSeasonalBanner ? seasonalMeta.bannerText : settings.announcement}
        </div>
      )}

      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--brand-bg) 94%, transparent)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="lg:hidden w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-text)' }}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <Link to="/">
              <HawaaLogo size="md" {...logoProps} />
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-[13px] uppercase tracking-[0.14em] font-medium">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink to="/collections" className={navLinkClass}>
              Collections
            </NavLink>
            {theme.showPromoBanner && theme.promoPriceCap > 0 && (
              <Link
                to="/shop?filter=under-500"
                className={`transition whitespace-nowrap ${
                  location.search.includes('under-500')
                    ? 'text-[var(--brand-primary)] font-semibold'
                    : 'text-[var(--brand-text-muted)] hover:text-[var(--brand-primary)]'
                }`}
              >
                Under {theme.promoPriceCap} {settings.currency}
              </Link>
            )}
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Delivery &amp; Contact
            </NavLink>
          </nav>

          <div className="flex items-center gap-2.5">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border flex items-center justify-center transition hover:opacity-80"
                style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-primary)' }}
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-xs uppercase tracking-wider font-semibold transition cursor-pointer hover:opacity-92"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag</span>
              {totalBagItems > 0 && (
                <span
                  className="min-w-4.5 h-4.5 px-1 rounded-full bg-white text-[11px] font-bold flex items-center justify-center"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  {totalBagItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="lg:hidden border-t px-4 py-4 space-y-2 text-sm font-medium"
            style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
          >
            <NavLink to="/" end className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]">
              Home
            </NavLink>
            <NavLink to="/shop" className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]">
              Shop All
            </NavLink>
            <NavLink to="/collections" className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]">
              Collections
            </NavLink>
            <Link
              to="/shop?filter=under-500"
              className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]"
              style={{ color: 'var(--brand-primary)' }}
            >
              Under 500 {settings.currency}
            </Link>
            <NavLink to="/about" className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]">
              About {settings.storeName}
            </NavLink>
            <NavLink to="/contact" className="block px-3 py-2 rounded-lg hover:bg-[var(--brand-accent-light)]">
              Delivery &amp; Contact
            </NavLink>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        <Outlet />
      </main>

      <footer
        className="mt-auto border-t relative z-10"
        style={{ backgroundColor: 'var(--brand-surface)', borderColor: 'var(--brand-border)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <HawaaLogo size="sm" {...logoProps} />
            <p
              className="text-xs leading-relaxed max-w-xs"
              style={{ color: 'var(--brand-text-muted)' }}
            >
              {settings.tagline}. {settings.deliveryNote}.
            </p>
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80"
                style={{ color: 'var(--brand-primary)' }}
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                {settings.instagramHandle}
              </a>
            )}
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold mb-3">Shop</h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--brand-text-muted)' }}>
              <li>
                <Link to="/shop" className="hover:text-[var(--brand-primary)]">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=under-500" className="hover:text-[var(--brand-primary)]">
                  Under 500 {settings.currency}
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[var(--brand-primary)]">
                  All Collections
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold mb-3">Collections</h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--brand-text-muted)' }}>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/collections/${cat.slug}`} className="hover:text-[var(--brand-primary)]">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--brand-text-muted)' }}>
              <li>
                <Link to="/about" className="hover:text-[var(--brand-primary)]">
                  About &amp; Guide
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--brand-primary)]">
                  Delivery &amp; Contact
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[var(--brand-primary)]">
                  Shopping Bag &amp; Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="border-t py-4 px-4 text-center text-[11px]"
          style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-text-muted)' }}
        >
          © {new Date().getFullYear()} {settings.storeName}{' '}
          {theme.storeSubtitle ? `${theme.storeSubtitle} ` : ''}
          {settings.arabicName ? `(${settings.arabicName})` : ''}
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onProceedToCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />
    </div>
  );
}
