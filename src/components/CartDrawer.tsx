import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatInr } from '../lib/format';
import { extractCatalogBaseId } from '../lib/pricing';
import { LuxuryVisualMedia } from './LuxuryVisualMedia';

export function CartDrawer() {
  const {
    items,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    couponCode,
    couponResult,
    applyCoupon,
    removeCoupon,
    subtotalInr,
    discountInr,
    taxInr,
    deliveryInr,
    totalInr,
  } = useCart();
  const [promoInput, setPromoInput] = useState(couponCode);
  const [promoFeedback, setPromoFeedback] = useState<string>('');
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setPromoInput(couponCode);
  }, [couponCode]);

  if (!cartOpen) return null;

  const handleApplyCoupon = async () => {
    setApplying(true);
    setPromoFeedback('');
    const result = await applyCoupon(promoInput);
    if (!result.valid) {
      setPromoFeedback(result.message);
    }
    setApplying(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#07130D] border-l border-[#C99A42]/30 h-full flex flex-col">
        <div className="px-6 py-5 border-b border-[#C99A42]/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C99A42]" />
            <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Your LUXORA Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close Cart"
            className="text-[#BDB8AA] hover:text-[#E8C77E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full border border-[#C99A42]/30 flex items-center justify-center text-[#C99A42]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-serif-display text-xl text-[#F3EBDD]">Your bag is currently empty</p>
              <p className="text-sm text-[#BDB8AA]">
                Explore bespoke furniture, lighting, or interior design packages to begin.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase tracking-wider"
              >
                Explore Store
              </button>
            </div>
          ) : (
            items.map((item) => {
              const baseId = extractCatalogBaseId(item);
              return (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 rounded border border-[#C99A42]/20 bg-[#0A1710]"
                >
                  <Link
                    to={item.itemType === 'package' ? '/packages' : `/shop/${baseId}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-20 rounded overflow-hidden shrink-0 border border-[#C99A42]/20 block"
                  >
                    <LuxuryVisualMedia
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      visualTheme={item.visualTheme || 'photo'}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#C99A42]">
                      {item.itemType === 'package'
                        ? 'Digital Design Package'
                        : item.variant
                          ? `${item.variant}`
                          : item.subtitle}
                    </p>
                    <h3 className="text-sm font-medium text-[#F3EBDD] truncate">{item.title}</h3>
                    <div className="flex items-center justify-between text-xs mt-1">
                      <span className="font-mono-tabular text-[#BDB8AA]">{formatInr(item.priceInr)} ea</span>
                      <span className="font-mono-tabular text-[#E8C77E] font-semibold">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center border border-[#C99A42]/30 rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 text-[#BDB8AA] hover:text-[#E8C77E]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-tabular text-[#F3EBDD]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 text-[#BDB8AA] hover:text-[#E8C77E]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#BDB8AA] hover:text-red-400 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#C99A42]/20 bg-[#050705] space-y-4">
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Demo code: WELCOME10 or LUXORA10"
                  className="flex-1 bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] placeholder:text-[#BDB8AA]/50 focus:outline-none focus:border-[#E8C77E]"
                />
                {couponCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setPromoFeedback('');
                    }}
                    className="px-3 py-2 rounded border border-red-400/40 text-xs text-red-300 hover:bg-red-950/30"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={applying}
                    onClick={() => void handleApplyCoupon()}
                    className="px-4 py-2 rounded border border-[#C99A42]/45 text-xs font-medium text-[#E8C77E] hover:bg-[#C99A42]/10"
                  >
                    {applying ? '...' : 'Apply'}
                  </button>
                )}
              </div>
              {couponCode && couponResult && (
                <p className={`text-[11px] flex items-center gap-1.5 ${couponResult.valid ? 'text-[#E8C77E]' : 'text-amber-300'}`}>
                  <Tag className="w-3 h-3 shrink-0" />
                  <span>{couponResult.message}</span>
                </p>
              )}
              {!couponCode && promoFeedback && (
                <p className="text-[11px] text-red-300">{promoFeedback}</p>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-[#BDB8AA]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(subtotalInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-[#E8C77E]">
                  <span>Demo Coupon ({couponCode})</span>
                  <span className="font-mono-tabular">−{formatInr(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(taxInr)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery &amp; Crating</span>
                <span className="font-mono-tabular text-[#F3EBDD]">
                  {deliveryInr === 0 ? 'Complimentary' : formatInr(deliveryInr)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#C99A42]/20 text-sm font-semibold text-[#F3EBDD]">
                <span>Final Payable (INR)</span>
                <span className="font-mono-tabular text-[#E8C77E]">{formatInr(totalInr)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 rounded border border-[#C99A42]/45 text-xs font-semibold tracking-wider uppercase text-[#E8C77E] hover:bg-[#10251A]"
              >
                View Full Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="btn-gold-gradient py-3 rounded text-xs font-semibold tracking-wider uppercase"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
