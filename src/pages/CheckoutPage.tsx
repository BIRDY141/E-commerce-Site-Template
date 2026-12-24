import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { Order } from '../types';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { InstagramIcon } from '../components/InstagramIcon';

export function CheckoutPage() {
  const { settings, cart, subtotal, updateQty, removeItem, clearCart } = useStore();

  const zones = settings?.theme.deliveryZones || [{ name: 'Cairo', fee: 65 }];
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<string>(zones[0]?.name || 'Cairo');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [whatsappSent, setWhatsappSent] = useState(false);

  if (!settings) return null;

  const validatePhone = (raw: string): string | null => {
    const cleaned = raw.replace(/[\s\-()]/g, '');
    if (settings.theme.requireEgyptianPhone) {
      const match = cleaned.match(/^(?:\+?20|0020|0)?(1[0125]\d{8})$/);
      if (!match) return null;
      const digits = `0${match[1]}`;
      if (/^(\d)\1{7}$/.test(digits.slice(3))) return null;
      return digits;
    }
    return /^\+?\d{7,15}$/.test(cleaned) ? cleaned : null;
  };

  const matchedZone = zones.find((z) => z.name === city) || zones[0];
  const baseFee = matchedZone ? matchedZone.fee : settings.deliveryFeeCairo;
  const freeThreshold = settings.freeDeliveryThreshold || 0;
  const qualifiesFree = freeThreshold > 0 && subtotal >= freeThreshold;
  const deliveryFee = cart.length === 0 ? 0 : qualifiesFree ? 0 : baseFee;
  const total = subtotal + deliveryFee;

  const buildWhatsAppLink = (order: Order) => {
    const cleanNum = settings.whatsappNumber.replace(/[^0-9]/g, '');
    if (!cleanNum) return null;
    const itemLines = order.items
      .map(
        (i) =>
          `- ${i.name} (${i.size}, ${i.color}) x${i.quantity} — ${i.price * i.quantity} ${settings.currency}`,
      )
      .join('\n');
    const text = encodeURIComponent(
      `Hello ${settings.storeName},\nOrder Reference: ${order.orderNumber}\n\n${itemLines}\n\nTotal: ${order.total} ${settings.currency} (Cash on Delivery)\nName: ${order.customerName}\nPhone: ${order.phone}\nAddress: ${order.city}, ${order.area} — ${order.address}`,
    );
    return `https://wa.me/${cleanNum}?text=${text}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validPhone = validatePhone(phone);
    if (!validPhone) {
      setError(
        settings.theme.requireEgyptianPhone
          ? 'Please enter a valid 11-digit Egyptian mobile number (e.g. 010, 011, 012, or 015XXXXXXXX).'
          : 'Please enter a valid phone number.',
      );
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customerName,
        phone: validPhone,
        city,
        area,
        address,
        notes,
        items: cart,
      });
      setPlacedOrder(order);
      setWhatsappSent(false);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const waLink = buildWhatsAppLink(placedOrder);
    const mustConfirmWa = Boolean(waLink && settings.theme.requireWhatsappConfirm);
    return (
      <div className="max-w-xl mx-auto w-full px-4 py-16 text-center space-y-6">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
            whatsappSent || !mustConfirmWa
              ? 'bg-[#EDF6F0] text-[#4F7D5C]'
              : 'bg-[#FFF5E6] text-[#9B6321]'
          }`}
        >
          {whatsappSent || !mustConfirmWa ? (
            <CheckCircle2 className="w-9 h-9" />
          ) : (
            <MessageCircle className="w-8 h-8" />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A65E6E] font-semibold">
            Order #{placedOrder.orderNumber}
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#3F2B2F]">
            {whatsappSent || !mustConfirmWa
              ? `Thank you, ${placedOrder.customerName}`
              : 'One Last Step: Confirm on WhatsApp'}
          </h1>
          <p className="text-sm text-[#6E5359] leading-relaxed">
            {mustConfirmWa && !whatsappSent ? (
              <>
                Your order details are saved, but <strong>you must send your order via WhatsApp</strong>{' '}
                below to confirm delivery to{' '}
                <strong>
                  {placedOrder.area}, {placedOrder.city}
                </strong>
                .
              </>
            ) : (
              <>
                Your order is confirmed for delivery to{' '}
                <strong>
                  {placedOrder.area}, {placedOrder.city}
                </strong>
                . We will reach out on <strong>{placedOrder.phone}</strong> before dispatch.
              </>
            )}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#EFE0E4] p-5 text-left space-y-3 text-xs text-[#664D52]">
          {placedOrder.items.map((item, idx) => (
            <div key={idx} className="flex justify-between gap-4">
              <span>
                {item.name} ({item.size}, {item.color}) × {item.quantity}
              </span>
              <span className="font-semibold text-[#3F2B2F]">
                {(item.price * item.quantity).toLocaleString()} {settings.currency}
              </span>
            </div>
          ))}
          <div className="pt-2 border-t border-[#F4E6EA] flex justify-between">
            <span>Delivery ({placedOrder.city})</span>
            <span>
              {placedOrder.deliveryFee === 0
                ? 'Free'
                : `${placedOrder.deliveryFee} ${settings.currency}`}
            </span>
          </div>
          <div className="pt-2 border-t border-[#F4E6EA] flex justify-between text-sm font-semibold text-[#3F2B2F]">
            <span>Total Due (Cash on Delivery)</span>
            <span>
              {placedOrder.total.toLocaleString()} {settings.currency}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          {waLink ? (
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => setWhatsappSent(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold shadow-sm transition"
            >
              <MessageCircle className="w-5 h-5" />
              {whatsappSent ? 'Resend Order on WhatsApp' : 'Send Order on WhatsApp to Confirm (Required)'}
            </a>
          ) : (
            <div className="p-3 rounded-lg bg-[#FCEEEF] border border-[#EBCAD2] text-xs text-[#8F4D5C]">
              WhatsApp number is not configured yet in Store Settings.
            </div>
          )}

          {(whatsappSent || !mustConfirmWa) && (
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FCEEEF] hover:bg-[#F7DFE5] text-[#8F4D5C] text-sm font-medium border border-[#EBCAD2] transition"
              >
                <InstagramIcon className="w-4 h-4" />
                {settings.instagramHandle}
              </a>
              <Link
                to="/shop"
                className="flex-1 inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#3F2B2F] text-white text-sm font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto w-full px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#FCEEEF] text-[#B97B89] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#3F2B2F]">
          Your shopping bag is empty
        </h1>
        <p className="text-sm text-[#7A5E64]">
          Add a pajama or lounge set to your bag before checking out.
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-lg bg-[#A65E6E] text-white text-sm font-medium"
        >
          Browse Homewear
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <nav className="text-xs text-[#8D7177] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#3F2B2F]">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#3F2B2F]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[#3F2B2F] font-medium">Checkout</span>
      </nav>

      <h1 className="font-display text-4xl font-semibold text-[#3F2B2F] mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Delivery Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-white border border-[#EFE0E4] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#F3E5E9] pb-4">
            <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">
              Delivery Address
            </h2>
            <span className="text-xs font-medium text-[#8F4D5C] bg-[#FCEEEF] px-2.5 py-1 rounded">
              Cash on Delivery
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Full Name *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                Mobile Number *
              </label>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
                />
                <p className="text-[11px] text-[#8D7177] mt-1">
                  Egyptian mobile number (010 / 011 / 012 / 015)
                </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                City / Delivery Zone *
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              >
                {zones.map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name} ({z.fee} {settings.currency})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#664D52] mb-1.5">
                District / Area *
              </label>
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. New Cairo, Maadi, Heliopolis, Sheikh Zayed"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Detailed Street Address *
            </label>
            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street name, building number, floor & apartment"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#664D52] mb-1.5">
              Order Notes (Optional)
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions or preferred time"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D5DA] bg-white text-sm focus:outline-none focus:border-[#A65E6E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
          >
            {submitting
              ? 'Placing Order...'
              : `Complete Order · ${total.toLocaleString()} ${settings.currency}`}
          </button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-[#FDF5F6] border border-[#EFE0E4] p-6 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">Order Summary</h2>

          <div className="space-y-3">
            {cart.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#EFE0E4]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 rounded-lg object-cover bg-[#F9F3F0] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#3F2B2F] leading-snug">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#876A71] mt-0.5">
                        {item.size} · {item.color}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-[#B8979E] hover:text-[#A65E6E] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded border border-[#EAD8DC] bg-[#FFFCFA]">
                      <button
                        type="button"
                        onClick={() => updateQty(idx, -1)}
                        className="w-6 h-6 flex items-center justify-center text-[#5C4347] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(idx, 1)}
                        className="w-6 h-6 flex items-center justify-center text-[#5C4347] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-[#3F2B2F]">
                      {(item.price * item.quantity).toLocaleString()} {settings.currency}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#EAD8DC] text-sm">
            <div className="flex justify-between text-[#7A5E64]">
              <span>Subtotal</span>
              <span>
                {subtotal.toLocaleString()} {settings.currency}
              </span>
            </div>
            <div className="flex justify-between text-[#7A5E64]">
              <span>Delivery ({city})</span>
              <span>
                {deliveryFee === 0 ? (
                  <span className="text-[#4F7D5C] font-medium">Free</span>
                ) : (
                  `${deliveryFee.toLocaleString()} ${settings.currency}`
                )}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#3F2B2F] pt-2 border-t border-[#EAD8DC]">
              <span>Total</span>
              <span>
                {total.toLocaleString()} {settings.currency}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
