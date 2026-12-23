import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import type { OrderItem, StoreSettings } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: OrderItem[];
  settings: Omit<StoreSettings, 'adminPin'>;
  onClose: () => void;
  onProceedToCheckout: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart?: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  onClose,
  onProceedToCheckout,
  onUpdateQty,
  onRemoveItem,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const freeThreshold = settings.freeDeliveryThreshold || 0;
  const qualifiesFree = freeThreshold > 0 && subtotal >= freeThreshold;
  const deliveryFee = items.length === 0 ? 0 : qualifiesFree ? 0 : settings.deliveryFeeCairo;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2D1E21]/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFCFA] h-full shadow-2xl border-l border-[#EEDCE0] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFE0E4] flex items-center justify-between bg-white">
          <h2 className="font-display text-2xl font-semibold text-[#3F2B2F]">Shopping Bag</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#FCEEEF] flex items-center justify-center text-[#6E5459] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {freeThreshold > 0 && items.length > 0 && (
          <div className="px-6 py-3 bg-[#FCEEEF]/75 border-b border-[#EFE0E4]">
            <div className="flex items-center gap-2 text-xs text-[#734B54]">
              <Truck className="w-4 h-4 text-[#A65E6E] shrink-0" />
              {qualifiesFree ? (
                <span>You qualify for free delivery across Cairo &amp; Giza.</span>
              ) : (
                <span>
                  Add{' '}
                  <strong>
                    {remainingForFree.toLocaleString()} {settings.currency}
                  </strong>{' '}
                  more for free delivery.
                </span>
              )}
            </div>
            <div className="mt-2 h-1 rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-[#A65E6E] transition-all duration-300"
                style={{ width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#B97B89]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#3F2B2F]">
                  Your bag is empty
                </p>
                <p className="text-sm text-[#866A70] mt-1">
                  Browse our latest sets to add items to your bag.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg bg-[#A65E6E] text-white text-sm font-medium hover:bg-[#8F4D5C] transition cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#EFE0E4]"
              >
                <img
                  src={item.image || 'https://fjuuxyjgkhlfskczohbv.supabase.co/storage/v1/object/public/product-images/pajama-teddy.jpg'}
                  alt={item.name}
                  className="w-18 h-24 rounded-lg object-cover bg-[#F9F3F0] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#3F2B2F] leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        className="text-[#B8979E] hover:text-[#A65E6E] p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#876A71] mt-0.5">
                      {item.size} · {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-md border border-[#EAD8DC] bg-[#FFFCFA]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        className="w-7 h-7 flex items-center justify-center text-[#5C4347] hover:text-[#A65E6E] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#5C4347] hover:text-[#A65E6E] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#3F2B2F]">
                      {(item.price * item.quantity).toLocaleString()} {settings.currency}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#EFE0E4] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#7A5E64]">
                <span>Subtotal</span>
                <span>
                  {subtotal.toLocaleString()} {settings.currency}
                </span>
              </div>
              <div className="flex justify-between text-[#7A5E64]">
                <span>Estimated Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-[#4F7D5C] font-medium">Free</span>
                  ) : (
                    `${deliveryFee.toLocaleString()} ${settings.currency}`
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#3F2B2F] pt-2 border-t border-[#F3E5E9]">
                <span>Total</span>
                <span>
                  {total.toLocaleString()} {settings.currency}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3 rounded-lg bg-[#A65E6E] hover:bg-[#8F4D5C] text-white font-semibold text-sm transition cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
