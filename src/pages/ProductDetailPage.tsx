import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, Star, Truck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatInr, isValidIndianPinCode } from '../lib/format';
import { makeCartItemId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

export function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products, designs } = useCatalog();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const product = products.find((p) => p.id === productId);
  const [quantity, setQuantity] = useState(1);
  const [selectedFinish, setSelectedFinish] = useState(0);
  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState<{
    region: string;
    estimatedDays: string;
    whiteGloveAssembly: boolean;
    codEligible: boolean;
    shippingFeeInr: number;
  } | null>(null);
  const [pinError, setPinError] = useState('');
  const [checkingPin, setCheckingPin] = useState(false);

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-serif-display text-4xl mb-3">Product Not Found</h1>
        <Link to="/shop" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
          Return to Store
        </Link>
      </div>
    );
  }

  const saved = isInWishlist(product.id);
  const finishes =
    product.availableColours && product.availableColours.length > 0
      ? product.availableColours
      : [product.colour, 'Natural Oak Finish', 'Brushed Brass Accent'];
  const featuredInDesigns = designs.filter((d) => d.linkedProductIds.includes(product.id)).slice(0, 3);
  const related = products
    .filter((p) => p.id !== product.id && (p.subCategory === product.subCategory || p.category === product.category))
    .slice(0, 3);

  const checkPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setPinResult(null);
    if (!isValidIndianPinCode(pinCode)) {
      setPinError('Enter a valid 6-digit Indian PIN code (e.g., 400001).');
      return;
    }
    setCheckingPin(true);
    try {
      const res = await fetch('/api/delivery/check-pincode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pinCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not verify PIN code');
      setPinResult(data);
    } catch (err: unknown) {
      setPinError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setCheckingPin(false);
    }
  };

  const handleAdd = (goToCheckout = false) => {
    const selectedVariant = finishes[selectedFinish] || product.colour;
    addToCart(
      {
        id: makeCartItemId(product.id, selectedVariant),
        productId: product.id,
        variant: selectedVariant,
        itemType: 'product',
        title: product.name,
        subtitle: `${product.subCategory} · ${selectedVariant}`,
        priceInr: product.priceInr,
        imageUrl: product.imageUrl,
        visualTheme: product.visualTheme,
      },
      quantity
    );
    if (goToCheckout) {
      navigate('/checkout');
    }
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-10">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-14">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E8C77E] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to LUXORA Store</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#C99A42]/30 bg-[#0A1710]">
              <LuxuryVisualMedia
                imageUrl={product.imageUrl}
                alt={product.name}
                visualTheme={product.visualTheme || 'photo'}
                subtitle={product.brand}
              />
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#C99A42]">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.subCategory}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#E8C77E] font-mono-tabular">
                  <Star className="w-3.5 h-3.5 fill-[#C99A42]" /> {product.rating.toFixed(1)} · {product.reviewCount} Sample Reviews
                </span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD] mt-2 leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3 mt-4">
                <span className="font-mono-tabular text-3xl font-semibold text-[#E8C77E]">
                  {formatInr(product.priceInr)}
                </span>
                {product.originalPriceInr && product.originalPriceInr > product.priceInr && (
                  <span className="font-mono-tabular text-base text-[#BDB8AA]/60 line-through">
                    {formatInr(product.originalPriceInr)}
                  </span>
                )}
                {product.discountPercent ? (
                  <span className="text-xs text-[#E8C77E]">Save {product.discountPercent}%</span>
                ) : null}
              </div>
              <p className="text-xs text-[#BDB8AA] mt-1">18% GST &amp; delivery calculated transparently in Cart &amp; Checkout · Free insured shipping above ₹25,000</p>
            </div>

            <p className="text-sm text-[#F3EBDD]/90 leading-relaxed">{product.description}</p>

            {/* Colour / Finish Variants */}
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-[#C99A42]">Available Colours &amp; Finishes</p>
              <div className="flex flex-wrap gap-2">
                {finishes.map((fin, idx) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setSelectedFinish(idx)}
                    className={`px-3.5 py-2 rounded border text-xs ${
                      selectedFinish === idx
                        ? 'border-[#E8C77E] bg-[#10251A] text-[#E8C77E]'
                        : 'border-[#C99A42]/25 bg-[#050705] text-[#BDB8AA]'
                    }`}
                  >
                    {fin}
                  </button>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div className="grid sm:grid-cols-2 gap-3 p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] text-xs">
              <div>
                <p className="text-[#BDB8AA]">Primary Material</p>
                <p className="text-[#F3EBDD] mt-0.5">{product.material}</p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Dimensions</p>
                <p className="font-mono-tabular text-[#F3EBDD] mt-0.5">{product.dimensions}</p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Ideal Room</p>
                <p className="text-[#F3EBDD] mt-0.5">{product.roomType}</p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Availability</p>
                <p className="text-[#E8C77E] mt-0.5">
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Currently Out of Stock'}
                </p>
              </div>
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-[#C99A42]/35 rounded bg-[#050705]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-[#BDB8AA] hover:text-[#E8C77E]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono-tabular">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="p-3 text-[#BDB8AA] hover:text-[#E8C77E]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(false)}
                className="btn-gold-gradient px-7 py-3.5 rounded text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
              >
                Add to Cart
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAdd(true)}
                className="px-6 py-3.5 rounded border border-[#C99A42] text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A] disabled:opacity-40"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() =>
                  void toggleWishlist({
                    id: product.id,
                    itemId: product.id,
                    itemType: 'product',
                    title: product.name,
                    subtitle: product.category,
                    priceInr: product.priceInr,
                    imageUrl: product.imageUrl,
                  })
                }
                aria-label="Save to Wishlist"
                className={`p-3.5 rounded border ${
                  saved ? 'border-[#C99A42] text-[#E8C77E]' : 'border-[#C99A42]/30 text-[#BDB8AA]'
                }`}
              >
                <Heart className="w-4 h-4" />
              </button>
            </div>

            {/* Indian PIN Code Delivery Checker */}
            <div className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#050705] space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#E8C77E]">
                <Truck className="w-4 h-4" />
                <span>Check Indian PIN Code Delivery &amp; White-Glove Assembly</span>
              </div>
              <form onSubmit={checkPin} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Enter 6-digit PIN (e.g. 400001)"
                  className="flex-1 bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs font-mono-tabular text-[#F3EBDD]"
                />
                <button
                  type="submit"
                  disabled={checkingPin}
                  className="px-4 py-2 rounded border border-[#C99A42]/50 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                >
                  {checkingPin ? 'Checking...' : 'Check'}
                </button>
              </form>
              {pinError && <p className="text-xs text-red-300">{pinError}</p>}
              {pinResult && (
                <div className="text-xs text-[#BDB8AA] space-y-1">
                  <p className="text-[#E8C77E]">
                    Deliverable to {pinResult.region} · Est. {pinResult.estimatedDays}
                  </p>
                  <p>
                    {pinResult.whiteGloveAssembly
                      ? 'White-glove room placement & assembly available.'
                      : 'Insured wooden-crate doorstep delivery.'}{' '}
                    · Cash on Delivery {pinResult.codEligible ? 'available' : 'unavailable'}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Featured in Room Designs (Shop This Look) */}
        {featuredInDesigns.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-[#C99A42]/20">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C99A42]">Shop This Look</p>
              <h2 className="font-serif-display text-3xl text-[#F3EBDD] mt-1">
                Featured in Curated Room Designs
              </h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {featuredInDesigns.map((des) => (
                <Link
                  key={des.id}
                  to={`/designs/${des.id}`}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden hover:border-[#E8C77E] transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <LuxuryVisualMedia
                      imageUrl={des.imageUrl}
                      alt={des.title}
                      visualTheme={des.visualTheme || 'photo'}
                      subtitle={des.colourPalette}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#C99A42]">
                      {des.roomCategory} · {des.style}
                    </p>
                    <h3 className="font-serif-display text-xl text-[#F3EBDD] mt-1 line-clamp-1">{des.title}</h3>
                    <p className="text-xs text-[#BDB8AA] mt-1">{des.colourPalette}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-[#C99A42]/20">
            <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Complementary Pieces</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/shop/${item.id}`}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden hover:border-[#E8C77E] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <LuxuryVisualMedia imageUrl={item.imageUrl} alt={item.name} visualTheme={item.visualTheme} />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#BDB8AA]">{item.subCategory}</p>
                    <h3 className="font-serif-display text-xl text-[#F3EBDD] mt-1">{item.name}</h3>
                    <p className="font-mono-tabular text-sm text-[#E8C77E] mt-2">{formatInr(item.priceInr)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
