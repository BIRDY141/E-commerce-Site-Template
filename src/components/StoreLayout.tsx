import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HawaaLogo } from './HawaaLogo';
import { InstagramIcon } from './InstagramIcon';
import { CartDrawer } from './CartDrawer';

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
      <div className="min-h-screen bg-[#FFFCFA] flex items-center justify-center">
        <HawaaLogo size="lg" showWordmark={false} />
      </div>
    );
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition whitespace-nowrap ${
      isActive ? 'text-[#A65E6E] font-semibold' : 'text-[#6B5056] hover:text-[#A65E6E]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCFA] text-[#3F2B2F]">
      <div className="bg-[#F8E7EB] border-b border-[#EED3DA] px-4 py-2 text-center text-xs tracking-wide text-[#754752] font-medium">
        {settings.announcement}
      </div>

      <header className="sticky top-0 z-40 bg-[#FFFCFA]/94 backdrop-blur-md border-b border-[#EFE1E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="lg:hidden w-9 h-9 rounded-lg border border-[#EAD6DC] flex items-center justify-center text-[#5C4347] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <Link to="/">
              <HawaaLogo size="md" />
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
            <Link
              to="/shop?filter=under-500"
              className={`transition whitespace-nowrap ${
                location.search.includes('under-500')
                  ? 'text-[#A65E6E] font-semibold'
                  : 'text-[#6B5056] hover:text-[#A65E6E]'
              }`}
            >
              Under 500 {settings.currency}
            </Link>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Delivery &amp; Contact
            </NavLink>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full border border-[#EAD6DC] hover:border-[#C896A2] flex items-center justify-center text-[#7A535C] transition"
            >
              <InstagramIcon className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-xs uppercase tracking-wider font-semibold transition cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag</span>
              {totalBagItems > 0 && (
                <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-white text-[#8F4D5C] text-[11px] font-bold flex items-center justify-center">
                  {totalBagItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#EFE1E5] bg-[#FFFCFA] px-4 py-4 space-y-2 text-sm font-medium">
            <NavLink
              to="/"
              end
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#3F2B2F]"
            >
              Home
            </NavLink>
            <NavLink
              to="/shop"
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#3F2B2F]"
            >
              Shop All
            </NavLink>
            <NavLink
              to="/collections"
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#3F2B2F]"
            >
              Collections
            </NavLink>
            <Link
              to="/shop?filter=under-500"
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#A65E6E]"
            >
              Under 500 {settings.currency}
            </Link>
            <NavLink
              to="/about"
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#3F2B2F]"
            >
              About Hawaa
            </NavLink>
            <NavLink
              to="/contact"
              className="block px-3 py-2 rounded-lg hover:bg-[#FCEEEF] text-[#3F2B2F]"
            >
              Delivery &amp; Contact
            </NavLink>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-[#EFE0E4] bg-[#FDF6F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <HawaaLogo size="sm" />
            <p className="text-xs text-[#7D6067] leading-relaxed max-w-xs">
              {settings.tagline}. Women&apos;s homewear delivered to your doorstep across Cairo
              &amp; Giza.
            </p>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5363] hover:text-[#3F2B2F]"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              {settings.instagramHandle}
            </a>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#3F2B2F] mb-3">
              Shop
            </h3>
            <ul className="space-y-2 text-xs text-[#74585F]">
              <li>
                <Link to="/shop" className="hover:text-[#A65E6E]">
                  All Homewear
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=under-500" className="hover:text-[#A65E6E]">
                  Under 500 {settings.currency}
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#A65E6E]">
                  All Collections
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#3F2B2F] mb-3">
              Collections
            </h3>
            <ul className="space-y-2 text-xs text-[#74585F]">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/collections/${cat.slug}`} className="hover:text-[#A65E6E]">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#3F2B2F] mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2 text-xs text-[#74585F]">
              <li>
                <Link to="/about" className="hover:text-[#A65E6E]">
                  About &amp; Fabric Guide
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#A65E6E]">
                  Cairo &amp; Giza Delivery
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#A65E6E]">
                  Shopping Bag &amp; Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#EFE0E4] py-4 px-4 text-center text-[11px] text-[#9A7E84]">
          © {new Date().getFullYear()} {settings.storeName} Homewear ({settings.arabicName}). Cairo
          &amp; Giza, Egypt.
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
