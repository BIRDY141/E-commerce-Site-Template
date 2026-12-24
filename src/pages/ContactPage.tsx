import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { InstagramIcon } from '../components/InstagramIcon';

export function ContactPage() {
  const { settings } = useStore();
  if (!settings) return null;

  const theme = settings.theme;
  const cleanWhatsapp = settings.whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-12">
      <nav className="text-xs flex items-center gap-2" style={{ color: 'var(--brand-text-muted)' }}>
        <Link to="/" className="hover:opacity-80">
          Home
        </Link>
        <span>/</span>
        <span className="font-medium" style={{ color: 'var(--brand-text)' }}>
          Delivery &amp; Contact
        </span>
      </nav>

      <div className="max-w-2xl">
        <p
          className="text-[11px] uppercase tracking-[0.22em] font-semibold"
          style={{ color: 'var(--brand-primary)' }}
        >
          Customer Care
        </p>
        <h1
          className="font-display text-4xl sm:text-5xl font-semibold mt-1"
          style={{ color: 'var(--brand-text)' }}
        >
          Delivery &amp; Contact
        </h1>
        <p className="text-sm sm:text-base mt-2 leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
          Shipping rates, payment options, and direct ways to reach {settings.storeName}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className="bg-white border p-7 space-y-4"
          style={{ borderColor: 'var(--brand-border)', borderRadius: 'var(--brand-radius-card)' }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--brand-accent-light)', color: 'var(--brand-primary)' }}
          >
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--brand-text)' }}>
            Delivery Rates
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
            {settings.deliveryNote}.
          </p>

          <div className="divide-y text-sm pt-2" style={{ borderColor: 'var(--brand-border)' }}>
            {theme.deliveryZones.map((zone) => (
              <div key={zone.name} className="py-2.5 flex justify-between">
                <span style={{ color: 'var(--brand-text-muted)' }}>{zone.name}</span>
                <span className="font-semibold" style={{ color: 'var(--brand-text)' }}>
                  {zone.fee} {settings.currency}
                </span>
              </div>
            ))}
            {settings.freeDeliveryThreshold > 0 && (
              <div className="py-2.5 flex justify-between">
                <span style={{ color: 'var(--brand-text-muted)' }}>Free Delivery Threshold</span>
                <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  Orders over {settings.freeDeliveryThreshold.toLocaleString()} {settings.currency}
                </span>
              </div>
            )}
            <div className="py-2.5 flex justify-between">
              <span style={{ color: 'var(--brand-text-muted)' }}>Payment</span>
              <span className="font-semibold" style={{ color: 'var(--brand-text)' }}>
                {theme.paymentMethodLabel || 'Cash on Delivery'}
              </span>
            </div>
          </div>
        </div>

        <div
          className="border p-7 flex flex-col justify-between gap-6"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
            borderRadius: 'var(--brand-radius-card)',
          }}
        >
          <div className="space-y-4">
            <div
              className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center"
              style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-primary)' }}
            >
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--brand-text)' }}>
              Get in Touch
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--brand-text-muted)' }}>
              Have a question about an item, sizing, or an existing order? Reach out directly using
              any of the channels below.
            </p>
          </div>

          <div className="space-y-2.5">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-white text-sm font-semibold transition hover:opacity-92"
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  borderRadius: 'var(--brand-radius-btn)',
                }}
              >
                <InstagramIcon className="w-4 h-4" />
                {settings.instagramHandle || 'Instagram'}
              </a>
            )}

            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white border text-sm font-semibold transition hover:bg-[var(--brand-accent-light)]"
                style={{
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-text)',
                  borderRadius: 'var(--brand-radius-btn)',
                }}
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                Chat on WhatsApp
              </a>
            )}

            {theme.contactEmail && (
              <a
                href={`mailto:${theme.contactEmail}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white border text-sm font-semibold transition hover:bg-[var(--brand-accent-light)]"
                style={{
                  borderColor: 'var(--brand-border)',
                  color: 'var(--brand-text)',
                  borderRadius: 'var(--brand-radius-btn)',
                }}
              >
                <Mail className="w-4 h-4" style={{ color: 'var(--brand-primary)' }} />
                {theme.contactEmail}
              </a>
            )}

            {(theme.tiktokUrl || theme.facebookUrl) && (
              <div className="flex gap-2.5 pt-1">
                {theme.tiktokUrl && (
                  <a
                    href={theme.tiktokUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-center py-2.5 px-4 bg-white border text-xs font-semibold hover:bg-[var(--brand-accent-light)]"
                    style={{
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-text)',
                      borderRadius: 'var(--brand-radius-btn)',
                    }}
                  >
                    TikTok
                  </a>
                )}
                {theme.facebookUrl && (
                  <a
                    href={theme.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-center py-2.5 px-4 bg-white border text-xs font-semibold hover:bg-[var(--brand-accent-light)]"
                    style={{
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-text)',
                      borderRadius: 'var(--brand-radius-btn)',
                    }}
                  >
                    Facebook
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
