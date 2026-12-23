import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { InstagramIcon } from '../components/InstagramIcon';

export function ContactPage() {
  const { settings } = useStore();
  if (!settings) return null;

  const cleanWhatsapp = settings.whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-12">
      <nav className="text-xs text-[#8D7177] flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">Delivery &amp; Contact</span>
      </nav>

      <div className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#A65E6E] font-semibold">
          Customer Care
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#3F2B2F] mt-1">
          Delivery &amp; Contact
        </h1>
        <p className="text-sm sm:text-base text-[#664D52] mt-2 leading-relaxed">
          Everything you need to know about ordering, Cairo &amp; Giza delivery rates, and reaching
          us directly for sizing questions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Delivery Details */}
        <div className="rounded-2xl bg-white border border-[#EFE0E4] p-7 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-[#FCEEEF] text-[#A65E6E] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
            Cairo &amp; Giza Delivery
          </h2>
          <p className="text-sm text-[#664D52] leading-relaxed">{settings.deliveryNote}.</p>

          <div className="divide-y divide-[#F4E6EA] text-sm pt-2">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#74585F]">Cairo Delivery Fee</span>
              <span className="font-semibold text-[#3F2B2F]">
                {settings.deliveryFeeCairo} {settings.currency}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#74585F]">Giza Delivery Fee</span>
              <span className="font-semibold text-[#3F2B2F]">
                {settings.deliveryFeeGiza} {settings.currency}
              </span>
            </div>
            {settings.freeDeliveryThreshold > 0 && (
              <div className="py-2.5 flex justify-between">
                <span className="text-[#74585F]">Free Delivery Threshold</span>
                <span className="font-semibold text-[#8F4D5C]">
                  Orders over {settings.freeDeliveryThreshold.toLocaleString()} {settings.currency}
                </span>
              </div>
            )}
            <div className="py-2.5 flex justify-between">
              <span className="text-[#74585F]">Payment Method</span>
              <span className="font-semibold text-[#3F2B2F]">Cash on Delivery</span>
            </div>
          </div>
        </div>

        {/* Direct Channels */}
        <div className="rounded-2xl bg-[#FDF5F6] border border-[#EFE0E4] p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-lg bg-white border border-[#EAD6DC] text-[#A65E6E] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">Get in Touch</h2>
            <p className="text-sm text-[#664D52] leading-relaxed">
              Need help choosing between Free Size and Plus Size, or want to check fabric thickness
              before ordering? Send us a message anytime on Instagram
              {cleanWhatsapp ? ' or WhatsApp' : ''}.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white text-sm font-semibold transition"
            >
              <InstagramIcon className="w-4 h-4" />
              Message {settings.instagramHandle} on Instagram
            </a>

            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-white hover:bg-[#FCEEEF] border border-[#E2BEC7] text-[#3F2B2F] text-sm font-semibold transition"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
