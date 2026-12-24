import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { settings } = useStore();
  if (!settings) return null;

  const theme = settings.theme;

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-14">
      <nav className="text-xs flex items-center gap-2" style={{ color: 'var(--brand-text-muted)' }}>
        <Link to="/" className="hover:opacity-80">
          Home
        </Link>
        <span>/</span>
        <span className="font-medium" style={{ color: 'var(--brand-text)' }}>
          About
        </span>
      </nav>

      {/* Brand Intro */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-6 space-y-4">
          {settings.arabicName && (
            <p className="font-arabic text-2xl" style={{ color: 'var(--brand-primary)' }}>
              {settings.arabicName}
            </p>
          )}
          <h1
            className="font-display text-4xl sm:text-5xl font-semibold leading-tight"
            style={{ color: 'var(--brand-text)' }}
          >
            {settings.tagline}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
            {theme.aboutText}
          </p>
          {settings.deliveryNote && (
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
              {settings.deliveryNote}.
            </p>
          )}
        </div>

        <div className="md:col-span-6">
          <div
            className="aspect-[4/3] overflow-hidden border"
            style={{
              borderColor: 'var(--brand-border)',
              backgroundColor: 'var(--brand-surface)',
              borderRadius: 'var(--brand-radius-card)',
            }}
          >
            <img
              src={theme.aboutImage || '/placeholders/about.svg'}
              alt={settings.storeName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Customizable Brand Highlights */}
      {theme.aboutHighlights.length > 0 && (
        <section className="space-y-5 pt-6 border-t" style={{ borderColor: 'var(--brand-border)' }}>
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Why Choose Us
            </p>
            <h2
              className="font-display text-3xl font-semibold mt-0.5"
              style={{ color: 'var(--brand-text)' }}
            >
              What Makes {settings.storeName} Different
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {theme.aboutHighlights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border p-6 space-y-2"
                style={{
                  borderColor: 'var(--brand-border)',
                  borderRadius: 'var(--brand-radius-card)',
                }}
              >
                {item.subtitle && (
                  <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--brand-primary)' }}>
                    {item.subtitle}
                  </p>
                )}
                <h3 className="font-semibold text-base" style={{ color: 'var(--brand-text)' }}>
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Optional Sizing Guide */}
      {theme.showSizeGuide && (
        <section
          className="border p-6 sm:p-10 space-y-5"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
            borderRadius: 'var(--brand-radius-card)',
          }}
        >
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] font-semibold"
              style={{ color: 'var(--brand-primary)' }}
            >
              Fit Reference
            </p>
            <h2
              className="font-display text-3xl font-semibold mt-0.5"
              style={{ color: 'var(--brand-text)' }}
            >
              Sizing Guide
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-text)' }}>
                  <th className="py-3 pr-4 font-semibold">Size</th>
                  <th className="py-3 px-4 font-semibold">Recommended Fit</th>
                  <th className="py-3 pl-4 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-text-muted)' }}>
                <tr>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--brand-text)' }}>Small / Medium</td>
                  <td className="py-3 px-4">50 – 70 kg</td>
                  <td className="py-3 pl-4">Standard regular fit.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--brand-text)' }}>Large / XL</td>
                  <td className="py-3 px-4">70 – 90 kg</td>
                  <td className="py-3 pl-4">Relaxed comfortable fit.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--brand-text)' }}>One Size / Free Size</td>
                  <td className="py-3 px-4">50 – 85 kg</td>
                  <td className="py-3 pl-4">Flexible relaxed cut.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 text-white text-xs uppercase tracking-wider font-semibold transition hover:opacity-92"
          style={{
            backgroundColor: 'var(--brand-primary)',
            borderRadius: 'var(--brand-radius-btn)',
          }}
        >
          Explore the Store
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
