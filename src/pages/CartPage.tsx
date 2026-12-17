import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Info, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatInr } from '../lib/format';
import { DEMO_COUPONS, extractCatalogBaseId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

export function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    couponCode,
    couponResult,
    applyCoupon,
    removeCoupon,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotalInr,
    discountInr,
    taxInr,
    deliveryInr,
    totalInr,
  } = useCart();

  const [couponInput, setCouponInput] = useState(couponCode);
  const [couponError, setCouponError] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setCouponInput(couponCode);
  }, [couponCode]);

  const handleApply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setApplying(true);
    setCouponError('');
    const result = await applyCoupon(couponInput);
    if (!result.valid) {
      setCouponError(result.message);
    }
    setApplying(false);
  };

  const applyDemoPreset = async (code: string) => {
    setCouponInput(code);
    setApplying(true);
    setCouponError('');
    const result = await applyCoupon(code);
    if (!result.valid) {
      setCouponError(result.message);
    }
    setApplying(false);
  };

  const taxableAfterDiscount = Math.max(0, subtotalInr - discountInr);
  const freeShippingRemaining = Math.max(0, 25000 - taxableAfterDiscount);
  const hasPhysical = items.some((i) => i.itemType === 'product');

  if (items.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <div className="w-16 h-16 rounded-full border border-[#C99A42]/40 bg-[#0A1710] flex items-center justify-center text-[#E8C77E]">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-serif-display text-4xl">Your LUXORA Shopping Bag Is Empty</h1>
        <p className="text-sm text-[#BDB8AA] max-w-md">
          Discover bespoke furniture, designer lighting, artisanal decor, or commission an architectural design package.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/shop" className="btn-gold-gradient px-6 py-3 rounded text-xs font-semibold uppercase tracking-wider">
            Explore Store
          </Link>
          <Link
            to="/packages"
            className="px-6 py-3 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A]"
          >
            View Design Packages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        <div className="border-b border-[#C99A42]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">LUXORA Shopping Bag</p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] mt-1">
              Review Your Selection
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/shop" className="text-[#E8C77E] hover:underline">
              ← Continue Shopping
            </Link>
            <button
              type="button"
              onClick={() => void clearCart()}
              className="text-[#BDB8AA] hover:text-red-400"
            >
              Clear Bag
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const baseId = extractCatalogBaseId(item);
              const detailLink = item.itemType === 'package' ? '/packages' : `/shop/${baseId}`;
              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                >
                  <div className="flex gap-4 items-center min-w-0 flex-1">
                    <Link
                      to={detailLink}
                      className="w-24 h-24 rounded-md overflow-hidden border border-[#C99A42]/25 shrink-0 block"
                    >
                      <LuxuryVisualMedia
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        visualTheme={item.visualTheme || 'photo'}
                      />
                    </Link>
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] uppercase tracking-widest text-[#C99A42]">
                        {item.itemType === 'package' ? 'Interior Design Package' : item.subtitle}
                      </p>
                      <Link
                        to={detailLink}
                        className="font-serif-display text-2xl text-[#F3EBDD] hover:text-[#E8C77E] block leading-snug"
                      >
                        {item.title}
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-[#BDB8AA]">
                          Finish / Tier: <span className="text-[#F3EBDD]">{item.variant}</span>
                        </p>
                      )}
                      {item.roomContext && (
                        <p className="text-[11px] text-[#BDB8AA]">Context: {item.roomContext}</p>
                      )}
                      <p className="text-xs font-mono-tabular text-[#BDB8AA]">
                        Unit Price: {formatInr(item.priceInr)}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#C99A42]/15">
                    <div className="text-right">
                      <p className="text-[11px] text-[#BDB8AA]">Item Total</p>
                      <p className="font-mono-tabular text-lg font-semibold text-[#E8C77E]">
                        {formatInr(item.priceInr * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-[#C99A42]/35 rounded bg-[#050705]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-[#BDB8AA] hover:text-[#E8C77E]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono-tabular text-[#F3EBDD]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-[#BDB8AA] hover:text-[#E8C77E]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded border border-[#C99A42]/20 text-[#BDB8AA] hover:text-red-400 hover:border-red-400/40"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Summary & Coupon Panel */}
          <div className="lg:col-span-4 space-y-5 sticky top-24">
            {/* Demo Coupon Box */}
            <div className="p-5 rounded-lg border border-[#C99A42]/30 bg-[#0A1710] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl text-[#E8C77E]">Privilege &amp; Demo Coupons</h2>
                <Tag className="w-4 h-4 text-[#C99A42]" />
              </div>

              <form onSubmit={handleApply} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code (e.g. WELCOME10)"
                  className="flex-1 bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-xs uppercase text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
                />
                {couponCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setCouponError('');
                    }}
                    className="px-4 py-2 rounded border border-red-400/40 text-xs font-medium text-red-300 hover:bg-red-950/30"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={applying}
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase"
                  >
                    {applying ? 'Checking...' : 'Apply'}
                  </button>
                )}
              </form>

              {couponCode && couponResult && (
                <p className={`text-xs ${couponResult.valid ? 'text-[#E8C77E]' : 'text-amber-300'}`}>
                  {couponResult.message}
                </p>
              )}
              {!couponCode && couponError && <p className="text-xs text-red-300">{couponError}</p>}

              <div className="p-3 rounded bg-[#050705] border border-[#C99A42]/20 space-y-2 text-[11px]">
                <p className="text-[#BDB8AA] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#C99A42] shrink-0" />
                  <span>Available Demo Promotional Codes (Click to apply):</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(DEMO_COUPONS)
                    .filter((c) => c.code !== 'EXPIRED20')
                    .map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => void applyDemoPreset(c.code)}
                        className="px-2.5 py-1 rounded border border-[#C99A42]/35 bg-[#0A1710] text-[#E8C77E] hover:border-[#E8C77E]"
                      >
                        {c.code} ({c.discountPercent}% · min ₹{c.minOrderInr.toLocaleString('en-IN')})
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Order Pricing Summary */}
            <div className="p-6 rounded-lg border border-[#C99A42]/35 bg-[#050705] space-y-4">
              <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Order Totals (INR)</h2>

              <div className="space-y-2 text-xs text-[#BDB8AA]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(subtotalInr)}</span>
                </div>
                <div className="flex justify-between text-[#E8C77E]">
                  <span>Discount {couponCode && discountInr > 0 ? `(${couponCode})` : ''}</span>
                  <span className="font-mono-tabular">
                    {discountInr > 0 ? `−${formatInr(discountInr)}` : '₹0'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated GST (18%)</span>
                  <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(taxInr)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Insured Shipping &amp; Crating</span>
                  <span className="font-mono-tabular text-[#F3EBDD]">
                    {deliveryInr === 0 ? 'Complimentary' : formatInr(deliveryInr)}
                  </span>
                </div>

                {hasPhysical && freeShippingRemaining > 0 && (
                  <p className="text-[11px] text-[#BDB8AA]/80 pt-1">
                    Add {formatInr(freeShippingRemaining)} more (post-discount) to unlock complimentary insured pan-India shipping.
                  </p>
                )}

                <div className="flex justify-between pt-3 border-t border-[#C99A42]/25 text-base font-semibold text-[#F3EBDD]">
                  <span>Final Payable</span>
                  <span className="font-mono-tabular text-[#E8C77E]">{formatInr(totalInr)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full btn-gold-gradient py-3.5 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#BDB8AA]">
                <ShieldCheck className="w-4 h-4 text-[#C99A42]" />
                <span>Server-revalidated pricing &amp; secure Indian checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
