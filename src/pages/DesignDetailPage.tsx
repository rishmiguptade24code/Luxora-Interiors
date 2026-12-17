import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Check, Layers, ShoppingBag, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { COLOUR_PALETTES } from '../data/catalogSeed';
import { formatInr } from '../lib/format';
import { makeCartItemId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

export function DesignDetailPage() {
  const { designId } = useParams();
  const { designs, products } = useCatalog();
  const { addToCart, addManyToCart, toggleWishlist, isInWishlist, addToast } = useCart();

  const design = designs.find((d) => d.id === designId);
  const [selectedLookIds, setSelectedLookIds] = useState<string[]>([]);
  const [showShopLook, setShowShopLook] = useState(true);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  const linkedProducts = useMemo(() => {
    if (!design) return [];
    return design.linkedProductIds
      .map((pid) => products.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [design, products]);

  // Similar products outside linkedProducts matching this room/colour
  const similarProducts = useMemo(() => {
    if (!design) return [];
    const linkedSet = new Set(design.linkedProductIds);
    const keywords = `${design.colourPalette} ${design.roomCategory} ${design.style}`.toLowerCase();
    return products
      .filter((p) => !linkedSet.has(p.id))
      .filter(
        (p) =>
          p.roomType.toLowerCase() === design.roomCategory.toLowerCase() ||
          keywords.includes(p.colour.split(' ')[0].toLowerCase())
      )
      .slice(0, 4);
  }, [design, products]);

  useEffect(() => {
    setSelectedLookIds(linkedProducts.filter((p) => p.stock > 0).map((p) => p.id));
    setActiveGalleryIdx(0);
  }, [design?.id, linkedProducts]);

  if (!design) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-serif-display text-4xl mb-3">Design Not Found</h1>
        <p className="text-sm text-[#BDB8AA] mb-6">The requested interior design entry could not be located.</p>
        <Link to="/designs" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
          Explore All Designs
        </Link>
      </div>
    );
  }

  const saved = isInWishlist(design.id);
  const paletteInfo =
    COLOUR_PALETTES.find((c) => c.name === design.colourPalette) || COLOUR_PALETTES[0];
  const relatedDesigns = designs
    .filter((d) => d.id !== design.id && (d.roomCategory === design.roomCategory || d.style === design.style))
    .slice(0, 3);

  const selectedLookProducts = linkedProducts.filter((p) => selectedLookIds.includes(p.id));
  const combinedLookTotal = selectedLookProducts.reduce((sum, p) => sum + p.priceInr, 0);

  const toggleLookItem = (id: string) => {
    setSelectedLookIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddCompleteLook = () => {
    if (selectedLookProducts.length === 0) {
      addToast('Select at least one product from this look.', 'info');
      return;
    }
    addManyToCart(
      selectedLookProducts.map((p) => {
        const defaultVariant = p.availableColours?.[0] || p.colour;
        return {
          id: makeCartItemId(p.id, defaultVariant),
          productId: p.id,
          variant: defaultVariant,
          itemType: 'product',
          title: p.name,
          subtitle: `${p.subCategory} · ${defaultVariant}`,
          priceInr: p.priceInr,
          imageUrl: p.imageUrl,
          visualTheme: p.visualTheme,
          roomContext: design.title,
        };
      })
    );
  };

  const handleSaveLookCollection = async () => {
    await toggleWishlist({
      id: design.id,
      itemId: design.id,
      itemType: 'design',
      title: `${design.title} (Shop Look Collection)`,
      subtitle: `${linkedProducts.length} linked pieces · ${design.roomCategory}`,
      priceInr: combinedLookTotal || design.estimatedBudgetInr,
      imageUrl: design.imageUrl,
    });
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-10">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-14">
        <Link
          to="/designs"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E8C77E] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Interior Gallery</span>
        </Link>

        {/* Top Split Overview */}
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#C99A42]/30 bg-[#050705]">
              {activeGalleryIdx === 0 ? (
                <LuxuryVisualMedia
                  imageUrl={design.imageUrl}
                  alt={design.title}
                  visualTheme={design.visualTheme || 'photo'}
                  subtitle={design.roomCategory}
                />
              ) : (
                <div className="w-full h-full bg-[#0A1710] p-8 sm:p-10 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.22em] text-[#C99A42]">
                      Room Material &amp; Colour Board
                    </p>
                    <h2 className="font-serif-display text-3xl text-[#F3EBDD]">{design.colourPalette}</h2>
                    <p className="text-xs text-[#BDB8AA]">{paletteInfo.description}</p>
                  </div>

                  <div className="grid grid-cols-4 gap-4 my-6">
                    {paletteInfo.swatches.map((hex) => (
                      <div key={hex} className="space-y-2">
                        <div
                          className="aspect-square rounded-lg border border-white/20 shadow-lg"
                          style={{ backgroundColor: hex }}
                        />
                        <p className="font-mono-tabular text-[11px] text-[#BDB8AA] uppercase">{hex}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#C99A42]/20 text-xs">
                    <div>
                      <p className="text-[#C99A42] uppercase tracking-wider mb-1">Primary Finishes</p>
                      <p className="text-[#F3EBDD]/90">{design.materials.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="text-[#C99A42] uppercase tracking-wider mb-1">Lighting Mood</p>
                      <p className="text-[#BDB8AA]">{design.lightingSuggestions}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setActiveGalleryIdx(0)}
                className={`w-28 aspect-[4/3] rounded overflow-hidden border ${
                  activeGalleryIdx === 0 ? 'border-[#E8C77E]' : 'border-[#C99A42]/25 opacity-70'
                }`}
              >
                <LuxuryVisualMedia imageUrl={design.imageUrl} alt={design.title} visualTheme={design.visualTheme} />
              </button>
              <button
                type="button"
                onClick={() => setActiveGalleryIdx(1)}
                className={`w-28 aspect-[4/3] rounded overflow-hidden border flex flex-col items-center justify-center p-2 bg-[#0A1710] ${
                  activeGalleryIdx === 1 ? 'border-[#E8C77E]' : 'border-[#C99A42]/25 opacity-75'
                }`}
              >
                <div className="flex gap-1 mb-1.5">
                  {paletteInfo.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-3.5 h-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <span className="text-[10px] uppercase tracking-wider text-[#E8C77E] flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Palette
                </span>
              </button>
            </div>
          </div>

          {/* Architectural Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#C99A42]">
                <span>{design.roomCategory}</span>
                <span aria-hidden="true">·</span>
                <span>{design.style}</span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-2 leading-tight">
                {design.title}
              </h1>
              <p className="text-sm text-[#BDB8AA] mt-3 leading-relaxed">{design.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] text-xs">
              <div>
                <p className="text-[#BDB8AA]">Estimated Project Budget</p>
                <p className="font-mono-tabular text-lg font-semibold text-[#E8C77E] mt-0.5">
                  {formatInr(design.estimatedBudgetInr)}
                </p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Recommended Dimensions</p>
                <p className="font-mono-tabular text-sm text-[#F3EBDD] mt-1">{design.recommendedDimensions}</p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Property Suitability</p>
                <p className="text-[#F3EBDD] mt-1">{design.propertySuitability}</p>
              </div>
              <div>
                <p className="text-[#BDB8AA]">Colour Palette</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex -space-x-1">
                    {paletteInfo.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-3.5 h-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <p className="text-[#F3EBDD]">{design.colourPalette}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="uppercase tracking-widest text-[#C99A42] mb-1.5">Curated Materials</p>
                <ul className="space-y-1 text-[#F3EBDD]/90">
                  {design.materials.map((m) => (
                    <li key={m}>· {m}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="uppercase tracking-widest text-[#C99A42] mb-1.5">Lighting Architecture</p>
                <p className="text-[#BDB8AA] leading-relaxed">{design.lightingSuggestions}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowShopLook(true);
                  document.getElementById('shop-this-look')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-gold-gradient px-6 py-3 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Shop This Look ({linkedProducts.length})</span>
              </button>

              <Link
                to="/packages"
                className="px-5 py-3 rounded border border-[#C99A42]/50 text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A]"
              >
                Purchase Design Package
              </Link>

              <Link
                to={`/services?room=${encodeURIComponent(design.roomCategory)}&style=${encodeURIComponent(design.style)}`}
                className="px-5 py-3 rounded border border-[#C99A42]/30 text-xs font-medium text-[#F3EBDD] hover:border-[#E8C77E]"
              >
                Request Consultation
              </Link>

              <button
                type="button"
                onClick={() =>
                  void toggleWishlist({
                    id: design.id,
                    itemId: design.id,
                    itemType: 'design',
                    title: design.title,
                    subtitle: `${design.roomCategory} · ${design.style}`,
                    priceInr: design.estimatedBudgetInr,
                    imageUrl: design.imageUrl,
                  })
                }
                className={`px-4 py-3 rounded border text-xs inline-flex items-center gap-1.5 ${
                  saved
                    ? 'border-[#C99A42] bg-[#C99A42]/15 text-[#E8C77E]'
                    : 'border-[#C99A42]/30 text-[#BDB8AA] hover:text-[#E8C77E]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{saved ? 'Saved' : 'Save Design'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* SHOP THIS LOOK SECTION */}
        {showShopLook && (
          <section
            id="shop-this-look"
            className="rounded-lg border border-[#C99A42]/35 bg-[#050705] p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#C99A42]/20 pb-5">
              <div>
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C99A42]">
                  <Sparkles className="w-4 h-4" />
                  <span>Shop This Look</span>
                </div>
                <h2 className="font-serif-display text-3xl text-[#F3EBDD] mt-1">
                  Color &amp; Style-Matched Furniture &amp; Decor
                </h2>
                <p className="text-xs text-[#BDB8AA] mt-1">
                  Toggle individual items below or add the full coordinated suite to your bag.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right mr-2">
                  <p className="text-[11px] text-[#BDB8AA]">
                    Selected ({selectedLookProducts.length} items)
                  </p>
                  <p className="font-mono-tabular text-xl font-semibold text-[#E8C77E]">
                    {formatInr(combinedLookTotal)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddCompleteLook}
                  className="btn-gold-gradient px-5 py-3 rounded text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                >
                  Add Complete Look to Cart
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveLookCollection()}
                  className="px-4 py-3 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                >
                  Save Collection
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {linkedProducts.map((product) => {
                const isSelected = selectedLookIds.includes(product.id);
                const unavailable = product.stock <= 0;
                const substitute = unavailable
                  ? products.find((p) => p.category === product.category && p.stock > 0 && p.id !== product.id)
                  : null;

                return (
                  <div
                    key={product.id}
                    className={`rounded-lg border p-4 bg-[#0A1710] flex flex-col justify-between space-y-3 transition-colors ${
                      isSelected ? 'border-[#C99A42]' : 'border-[#C99A42]/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <button
                          type="button"
                          disabled={unavailable}
                          onClick={() => toggleLookItem(product.id)}
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            isSelected ? 'text-[#E8C77E]' : 'text-[#BDB8AA]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              isSelected ? 'bg-[#C99A42] border-[#C99A42] text-[#050705]' : 'border-[#C99A42]/40'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                          </span>
                          <span>{isSelected ? 'Included' : 'Select'}</span>
                        </button>
                        <span className="text-[11px] text-[#BDB8AA]">{product.subCategory}</span>
                      </div>

                      <Link to={`/shop/${product.id}`} className="block aspect-[4/3] rounded overflow-hidden mb-3">
                        <LuxuryVisualMedia
                          imageUrl={product.imageUrl}
                          alt={product.name}
                          visualTheme={product.visualTheme || 'photo'}
                        />
                      </Link>
                      <Link
                        to={`/shop/${product.id}`}
                        className="font-serif-display text-lg text-[#F3EBDD] hover:text-[#E8C77E] block leading-snug"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[11px] text-[#BDB8AA] mt-1">{product.colour} · {product.dimensions}</p>
                    </div>

                    <div className="pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-sm font-semibold text-[#E8C77E]">
                        {formatInr(product.priceInr)}
                      </span>
                      {unavailable && substitute ? (
                        <Link
                          to={`/shop/${substitute.id}`}
                          className="text-[11px] text-[#E8C77E] underline"
                        >
                          Substitute Available
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            const defaultVariant = product.availableColours?.[0] || product.colour;
                            addToCart({
                              id: makeCartItemId(product.id, defaultVariant),
                              productId: product.id,
                              variant: defaultVariant,
                              itemType: 'product',
                              title: product.name,
                              subtitle: `${product.subCategory} · ${defaultVariant}`,
                              priceInr: product.priceInr,
                              imageUrl: product.imageUrl,
                              visualTheme: product.visualTheme,
                            });
                          }}
                          className="px-3 py-1.5 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                        >
                          Add Item
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Similar / Complementary Products */}
        {similarProducts.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Explore Similar Pieces</h2>
              <Link to="/shop" className="text-xs uppercase tracking-widest text-[#E8C77E] hover:underline">
                Visit Full Store →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/shop/${item.id}`}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden hover:border-[#E8C77E] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <LuxuryVisualMedia imageUrl={item.imageUrl} alt={item.name} visualTheme={item.visualTheme} />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#BDB8AA]">
                      {item.subCategory} · {item.colour}
                    </p>
                    <h3 className="font-serif-display text-lg text-[#F3EBDD] mt-1 line-clamp-1">{item.name}</h3>
                    <p className="font-mono-tabular text-sm text-[#E8C77E] mt-2">{formatInr(item.priceInr)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related Designs */}
        {relatedDesigns.length > 0 && (
          <section className="space-y-6">
            <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Related Interior Designs</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedDesigns.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/designs/${rel.id}`}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden hover:border-[#E8C77E] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <LuxuryVisualMedia imageUrl={rel.imageUrl} alt={rel.title} visualTheme={rel.visualTheme} />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#BDB8AA]">
                      {rel.roomCategory} · {rel.style}
                    </p>
                    <h3 className="font-serif-display text-xl text-[#F3EBDD] mt-1">{rel.title}</h3>
                    <p className="font-mono-tabular text-xs text-[#E8C77E] mt-2">
                      Est. {formatInr(rel.estimatedBudgetInr)}
                    </p>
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
