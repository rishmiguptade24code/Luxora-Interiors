import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Search, Star } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatInr } from '../lib/format';
import { makeCartItemId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

import {
  IMG_BEIGE_SOFA,
  IMG_BOTANICAL_DECOR,
  IMG_BRASS_CHANDELIER,
  IMG_CERAMIC_LAMP,
  IMG_CUSHIONS_THROW,
  IMG_IVORY_BED,
  IMG_MARBLE_TABLE,
  IMG_PERSIAN_RUG,
  IMG_WALNUT_WARDROBE,
  IMG_WHITE_KITCHEN,
} from '../data/catalogSeed';

const STORE_CATEGORIES = [
  'All',
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Lighting',
  'Home Decor',
  'Bathroom',
  'Other Furniture',
];

const QUICK_CATEGORY_SHOWCASE = [
  { label: 'Sofas & Sectionals', sub: 'Sectional Sofas', fallbackQuery: 'sofa', imageUrl: IMG_BEIGE_SOFA },
  { label: 'Beds & Headboards', sub: 'Beds', fallbackQuery: 'bed', imageUrl: IMG_IVORY_BED },
  { label: 'Coffee Tables', sub: 'Coffee Tables', fallbackQuery: 'coffee', imageUrl: IMG_MARBLE_TABLE },
  { label: 'Wardrobes', sub: 'Wardrobes', fallbackQuery: 'wardrobe', imageUrl: IMG_WALNUT_WARDROBE },
  { label: 'Chandeliers & Pendants', sub: 'Chandeliers & Pendants', fallbackQuery: 'pendant', imageUrl: IMG_BRASS_CHANDELIER },
  { label: 'Table & Floor Lamps', sub: 'Table Lamps', fallbackQuery: 'lamp', imageUrl: IMG_CERAMIC_LAMP },
  { label: 'Rugs & Curtains', sub: 'Rugs & Carpets', fallbackQuery: 'rug', imageUrl: IMG_PERSIAN_RUG },
  { label: 'Vases, Art & Mirrors', sub: 'Plants & Planters', fallbackQuery: 'planter', imageUrl: IMG_BOTANICAL_DECOR },
  { label: 'Cushions & Throws', sub: 'Cushions & Throws', fallbackQuery: 'cushion', imageUrl: IMG_CUSHIONS_THROW },
  { label: 'Modular Kitchens', sub: 'Modular Kitchen Cabinets', fallbackQuery: 'kitchen', imageUrl: IMG_WHITE_KITCHEN },
];

export function ShopPage() {
  const { products } = useCatalog();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [subCategory, setSubCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('All');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [colourFilter, setColourFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [searchText, setSearchText] = useState('');

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setSubCategory('All');
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const resetAllFilters = () => {
    handleCategoryChange('All');
    setPriceRange('All');
    setMaterialFilter('All');
    setColourFilter('All');
    setBrandFilter('All');
    setMinRating(0);
    setInStockOnly(false);
    setSearchText('');
  };

  const subCategories = useMemo(() => {
    const base = category === 'All' ? products : products.filter((p) => p.category === category);
    return ['All', ...Array.from(new Set(base.map((p) => p.subCategory)))];
  }, [products, category]);

  const brands = useMemo(() => ['All', ...Array.from(new Set(products.map((p) => p.brand)))], [products]);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (subCategory !== 'All' && p.subCategory !== subCategory) return false;
      if (brandFilter !== 'All' && p.brand !== brandFilter) return false;
      if (materialFilter !== 'All') {
        const mat = `${p.material}`.toLowerCase();
        if (materialFilter === 'Wood' && !/(oak|walnut|teak|ash|acacia|bamboo|wood|cane)/.test(mat))
          return false;
        else if (materialFilter === 'Marble' && !/(marble|travertine|quartz|stone)/.test(mat))
          return false;
        else if (materialFilter === 'Fabric' && !/(velvet|bouclé|linen|cotton|wool|suede)/.test(mat))
          return false;
        else if (materialFilter === 'Metal' && !/(brass|steel|iron|bronze|glass|ceramic)/.test(mat))
          return false;
      }
      if (colourFilter !== 'All') {
        const col = `${p.colour} ${(p.availableColours || []).join(' ')}`.toLowerCase();
        if (colourFilter === 'Beige' && !/(beige|ivory|cream|oatmeal|sand)/.test(col)) return false;
        else if (colourFilter === 'White' && !/(white|carrara|clear)/.test(col)) return false;
        else if (colourFilter === 'Navy' && !/(navy|blue|indigo|sapphire)/.test(col)) return false;
        else if (colourFilter === 'Terracotta' && !/(terracotta|rust|clay|cognac)/.test(col)) return false;
        else if (colourFilter === 'Pink' && !/(pink|blush|lavender|lilac)/.test(col)) return false;
        else if (colourFilter === 'Green' && !/(sage|olive|emerald|green)/.test(col)) return false;
        else if (colourFilter === 'Black' && !/(black|obsidian|grey|slate|charcoal)/.test(col)) return false;
        else if (colourFilter === 'Wood' && !/(oak|walnut|teak|wood|ash|natural)/.test(col)) return false;
        else if (colourFilter === 'Gold' && !/(gold|brass|amber)/.test(col)) return false;
      }
      if (minRating > 0 && p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;

      if (priceRange === 'under2k' && p.priceInr >= 2000) return false;
      if (priceRange === '2kto10k' && (p.priceInr < 2000 || p.priceInr > 10000)) return false;
      if (priceRange === '10kto30k' && (p.priceInr < 10000 || p.priceInr > 30000)) return false;
      if (priceRange === '30kto75k' && (p.priceInr < 30000 || p.priceInr > 75000)) return false;
      if (priceRange === 'above75k' && p.priceInr <= 75000) return false;

      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const hay = `${p.name} ${p.category} ${p.subCategory} ${p.roomType} ${p.material} ${p.colour}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceInr - b.priceInr;
      if (sortBy === 'price_desc') return b.priceInr - a.priceInr;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return a.id < b.id ? 1 : -1;
      const aPhoto = a.imageUrl && !a.imageUrl.startsWith('atelier://') ? 1 : 0;
      const bPhoto = b.imageUrl && !b.imageUrl.startsWith('atelier://') ? 1 : 0;
      if (aPhoto !== bPhoto) return bPhoto - aPhoto;
      const aFeat = a.featured ? 1 : 0;
      const bFeat = b.featured ? 1 : 0;
      if (aFeat !== bFeat) return bFeat - aFeat;
      return b.reviewCount - a.reviewCount;
    });
  }, [
    products,
    category,
    subCategory,
    brandFilter,
    materialFilter,
    colourFilter,
    minRating,
    inStockOnly,
    priceRange,
    searchText,
    sortBy,
  ]);

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        <div className="border-b border-[#C99A42]/20 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">LUXORA Store</p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] mt-1">
              Furniture, Lighting &amp; Home Decor
            </h1>
            <p className="text-sm text-[#BDB8AA] mt-2">
              50+ distinct pieces in realistic Indian pricing (INR) across beige, navy, blush, terracotta, oak, walnut and matte noir finishes.
            </p>
          </div>
          <p className="text-xs text-[#BDB8AA]">
            Showing <span className="font-mono-tabular text-[#E8C77E]">{filtered.length}</span> of {products.length} pieces
          </p>
        </div>

        {/* Visual Category Discovery Shelf */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C99A42]">Browse Visual Categories</p>
            {subCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSubCategory('All')}
                className="text-xs text-[#E8C77E] hover:underline"
              >
                Show All Subcategories
              </button>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {QUICK_CATEGORY_SHOWCASE.map((item) => {
              const active = subCategory === item.sub;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    handleCategoryChange('All');
                    setSubCategory(active ? 'All' : item.sub);
                  }}
                  className={`w-36 shrink-0 rounded-lg border overflow-hidden text-left transition-all ${
                    active
                      ? 'border-[#E8C77E] ring-1 ring-[#E8C77E]/60'
                      : 'border-[#C99A42]/25 hover:border-[#C99A42]'
                  } bg-[#0A1710]`}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <LuxuryVisualMedia imageUrl={item.imageUrl} alt={item.label} />
                  </div>
                  <p className="px-2.5 py-2 text-[11px] font-medium text-[#F3EBDD] truncate">{item.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'btn-gold-gradient'
                  : 'bg-[#0A1710] border border-[#C99A42]/25 text-[#BDB8AA] hover:text-[#F3EBDD]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filters & Sorting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-lg border border-[#C99A42]/20 bg-[#050705] text-xs">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#C99A42] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search sofa, cushion, rug, lamp, pooja mandir..."
              className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded pl-9 pr-3 py-2 text-[#F3EBDD]"
            />
          </div>

          <select
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {subCategories.map((sc) => (
              <option key={sc} value={sc}>
                {sc === 'All' ? 'All Product Types' : sc}
              </option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            <option value="All">All Prices (INR)</option>
            <option value="under2k">Under ₹2,000</option>
            <option value="2kto10k">₹2,000 – ₹10,000</option>
            <option value="10kto30k">₹10,000 – ₹30,000</option>
            <option value="30kto75k">₹30,000 – ₹75,000</option>
            <option value="above75k">Above ₹75,000</option>
          </select>

          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            <option value="All">All Materials</option>
            <option value="Fabric">Velvet, Bouclé, Linen &amp; Wool</option>
            <option value="Marble">Marble, Travertine &amp; Stone</option>
            <option value="Wood">Teak, Oak, Walnut &amp; Cane</option>
            <option value="Metal">Brass, Glass &amp; Ceramic</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            <option value="popular">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Sample Rating</option>
            <option value="newest">New Arrivals</option>
          </select>
        </div>

        {/* Secondary Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#BDB8AA]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span>Colour:</span>
              <select
                value={colourFilter}
                onChange={(e) => setColourFilter(e.target.value)}
                className="bg-[#0A1710] border border-[#C99A42]/25 rounded px-2.5 py-1 text-[#F3EBDD]"
              >
                <option value="All">Any Colour</option>
                <option value="Beige">Beige / Ivory / Cream</option>
                <option value="White">Pure White / Carrara</option>
                <option value="Navy">Navy / Royal Blue</option>
                <option value="Terracotta">Terracotta / Rust</option>
                <option value="Pink">Soft Pink / Lavender</option>
                <option value="Green">Sage / Olive / Emerald</option>
                <option value="Black">Matte Black / Slate Grey</option>
                <option value="Wood">Light Oak / Walnut / Teak</option>
                <option value="Gold">Champagne Gold / Brass</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span>Brand:</span>
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="bg-[#0A1710] border border-[#C99A42]/25 rounded px-2.5 py-1 text-[#F3EBDD]"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span>Preview Rating:</span>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="bg-[#0A1710] border border-[#C99A42]/25 rounded px-2.5 py-1 text-[#F3EBDD]"
              >
                <option value={0}>All Ratings</option>
                <option value={4.8}>4.8★ &amp; above (Sample)</option>
                <option value={4.5}>4.5★ &amp; above (Sample)</option>
              </select>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#C99A42]"
              />
              <span>In Stock Only</span>
            </label>
          </div>
          <span className="text-[11px] text-[#BDB8AA]/70">
            * Ratings shown are sample preview scores.
          </span>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-lg border border-[#C99A42]/20 bg-[#0A1710] space-y-3">
            <p className="font-serif-display text-2xl">No pieces match your active filters</p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => {
              const saved = isInWishlist(product.id);
              return (
                <div
                  key={product.id}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <Link to={`/shop/${product.id}`} className="aspect-[4/3] block overflow-hidden">
                      <LuxuryVisualMedia
                        imageUrl={product.imageUrl}
                        alt={product.name}
                        visualTheme={product.visualTheme || 'photo'}
                        subtitle={product.subCategory}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#BDB8AA]">
                        <span>{product.subCategory} · {product.colour}</span>
                        <span
                          title="Sample Demo Rating"
                          className="inline-flex items-center gap-1 text-[#E8C77E] font-mono-tabular"
                        >
                          <Star className="w-3.5 h-3.5 fill-[#C99A42] text-[#C99A42]" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>
                      <Link
                        to={`/shop/${product.id}`}
                        className="font-serif-display text-2xl text-[#F3EBDD] hover:text-[#E8C77E] block leading-snug"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#BDB8AA]">{product.material}</p>
                      <p className="text-[11px] text-[#BDB8AA]/80">
                        {product.stock > 0 ? `In Stock (${product.stock} ready)` : 'Made to Order / Out of Stock'}
                        {product.availableColours && product.availableColours.length > 1
                          ? ` · ${product.availableColours.length} colours`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-tabular text-base font-semibold text-[#E8C77E]">
                        {formatInr(product.priceInr)}
                      </span>
                      {product.originalPriceInr && product.originalPriceInr > product.priceInr && (
                        <span className="ml-2 text-xs font-mono-tabular text-[#BDB8AA]/60 line-through">
                          {formatInr(product.originalPriceInr)}
                        </span>
                      )}
                      {product.discountPercent ? (
                        <span className="ml-2 text-[11px] text-[#E8C77E]">({product.discountPercent}% off)</span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleWishlist({
                            id: product.id,
                            itemId: product.id,
                            itemType: 'product',
                            title: product.name,
                            subtitle: product.subCategory,
                            priceInr: product.priceInr,
                            imageUrl: product.imageUrl,
                          })
                        }
                        aria-label="Wishlist"
                        className={`p-2 rounded border ${
                          saved ? 'border-[#C99A42] text-[#E8C77E]' : 'border-[#C99A42]/30 text-[#BDB8AA]'
                        }`}
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={product.stock <= 0}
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
                        className="btn-gold-gradient px-3.5 py-2 rounded text-xs font-semibold whitespace-nowrap disabled:opacity-40"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
