import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bookmark, Compass, Layers, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import {
  IMG_HERO_LIVING,
  IMG_MOODBOARD,
  ROOM_CATEGORIES,
  SERVICES_LIST,
} from '../data/catalogSeed';
import { formatInr } from '../lib/format';
import { makeCartItemId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Define Your Home & Dimensions',
    text: 'Select your property type, BHK layout, room measurements, interior style, and comfortable INR budget in our interactive studio wizard.',
  },
  {
    num: '02',
    title: 'Explore Tailored Interiors & AI Concepts',
    text: 'Review room-by-room designs matched to your exact proportions, or upload a current room photo to generate an AI architectural concept.',
  },
  {
    num: '03',
    title: 'Purchase Packages & Shop This Look',
    text: 'Select a digital design package for 2D/3D architectural plans and order the exact sofas, lighting, and decor directly from the look.',
  },
  {
    num: '04',
    title: 'Track Delivery & Studio Milestones',
    text: 'Follow designer consultations, package deliverables, and pan-India furniture dispatches from one unified client dashboard.',
  },
];

export function HomePage() {
  const { designs, products, reviews } = useCatalog();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const popularDesigns = designs.filter((d) => d.popular).slice(0, 6);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div className="bg-[#07130D] text-[#F3EBDD]">
      {/* HERO SECTION */}
      <section className="relative min-h-[82vh] flex items-center overflow-hidden border-b border-[#C99A42]/25">
        <div className="absolute inset-0">
          <img
            src={IMG_HERO_LIVING}
            alt="LUXORA Emerald & Gold Luxury Living Room"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050705]/92 via-[#07130D]/75 to-[#07130D]/35" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 py-24 w-full">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-xs tracking-[0.28em] uppercase text-[#E8C77E]">
              LUXORA INTERIORS · INDIA’S BESPOKE HOME ATELIER
            </p>
            <h1 className="font-serif-display text-4xl sm:text-6xl lg:text-[66px] leading-[1.06] text-[#F3EBDD] text-balance">
              Transform Your House Into Your Dream Home.
            </h1>
            <p className="text-base sm:text-lg text-[#F3EBDD]/85 leading-relaxed max-w-2xl">
              Discover extraordinary interior designs, personalize every space to your exact room dimensions and budget, and shop heirloom-grade furniture and decor with LUXORA.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/design-your-home"
                className="btn-gold-gradient px-7 py-3.5 rounded text-xs font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5"
              >
                <span>Design My Home</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/designs"
                className="px-6 py-3.5 rounded border border-[#C99A42]/60 bg-[#050705]/60 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8C77E] hover:bg-[#10251A] transition-colors"
              >
                Explore Interiors
              </Link>
              <Link
                to="/shop"
                className="px-6 py-3.5 rounded border border-[#F3EBDD]/25 bg-[#050705]/40 text-xs font-semibold tracking-[0.14em] uppercase text-[#F3EBDD] hover:border-[#E8C77E] transition-colors"
              >
                Shop Collection
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: INTRODUCTION */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 border-b border-[#C99A42]/15">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs tracking-[0.25em] uppercase text-[#C99A42]">The LUXORA Philosophy</p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD] text-balance">
              Luxury Is in Every Detail.
            </h2>
            <p className="text-base text-[#BDB8AA] leading-relaxed max-w-2xl">
              From book-matched Udaipur emerald marble to hand-brushed champagne brass and Belgian velvet, LUXORA INTERIORS unites architectural rigor with effortless online personalization for Indian residences.
            </p>
            <div className="grid sm:grid-cols-3 gap-6 pt-4">
              <div className="p-5 rounded border border-[#C99A42]/25 bg-[#10251A]/50 space-y-2">
                <Compass className="w-5 h-5 text-[#E8C77E]" />
                <h3 className="font-serif-display text-xl text-[#F3EBDD]">Personalized Interiors</h3>
                <p className="text-xs text-[#BDB8AA] leading-relaxed">
                  Designs filtered to your BHK configuration, room dimensions, style, and INR budget.
                </p>
              </div>
              <div className="p-5 rounded border border-[#C99A42]/25 bg-[#10251A]/50 space-y-2">
                <ShoppingBag className="w-5 h-5 text-[#E8C77E]" />
                <h3 className="font-serif-display text-xl text-[#F3EBDD]">Premium Furniture</h3>
                <p className="text-xs text-[#BDB8AA] leading-relaxed">
                  Curated sofas, king beds, chandeliers, and modular pieces linked directly to every room look.
                </p>
              </div>
              <div className="p-5 rounded border border-[#C99A42]/25 bg-[#10251A]/50 space-y-2">
                <Layers className="w-5 h-5 text-[#E8C77E]" />
                <h3 className="font-serif-display text-xl text-[#F3EBDD]">Complete Home Solutions</h3>
                <p className="text-xs text-[#BDB8AA] leading-relaxed">
                  2D space plans, 3D concepts, AI room previews, and senior designer consultations in one studio.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-lg overflow-hidden border border-[#C99A42]/35 aspect-[4/3] shadow-2xl">
              <img
                src={IMG_MOODBOARD}
                alt="LUXORA Emerald Marble, Gold Leaf & Material Atelier"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050705]/85 via-transparent to-transparent flex items-end p-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8C77E]">Material Palette</p>
                  <p className="font-serif-display text-2xl text-[#F3EBDD]">
                    Forest Emerald, Veined Marble &amp; Brushed Gold
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: DESIGN YOUR HOME PROMINENT CTA */}
      <section className="bg-[#050705] border-b border-[#C99A42]/20 py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="rounded-lg border border-[#C99A42]/35 bg-gradient-to-r from-[#10251A] via-[#0A1710] to-[#07130D] p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs tracking-[0.24em] uppercase text-[#E8C77E]">
                Interactive Home Customizer
              </p>
              <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD] text-balance">
                Your Home. Your Style. Your Design.
              </h2>
              <p className="text-sm sm:text-base text-[#BDB8AA] leading-relaxed">
                Tell us your property type (1BHK to 5BHK Villa), enter your actual room dimensions in feet, choose from 15 architectural styles, and receive matched interiors with transparent INR estimates.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <Link
                to="/design-your-home?mode=full"
                className="btn-gold-gradient px-6 py-3.5 rounded text-xs font-semibold tracking-wider uppercase whitespace-nowrap"
              >
                Design My Full Home
              </Link>
              <Link
                to="/design-your-home?mode=single"
                className="px-6 py-3.5 rounded border border-[#C99A42]/55 text-xs font-semibold tracking-wider uppercase text-[#E8C77E] hover:bg-[#C99A42]/10 whitespace-nowrap transition-colors"
              >
                Design an Individual Room
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: EXPLORE BY ROOM */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 border-b border-[#C99A42]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Room-Wise Gallery</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
              Explore by Room &amp; Colour Palette
            </h2>
          </div>
          <Link to="/designs" className="text-xs uppercase tracking-widest text-[#E8C77E] hover:underline">
            View All {designs.length} Room Designs →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROOM_CATEGORIES.slice(0, 8).map((room) => (
            <Link
              key={room.name}
              to={`/designs?room=${encodeURIComponent(room.slug)}`}
              className="group relative rounded-lg overflow-hidden border border-[#C99A42]/25 bg-[#0A1710] aspect-[4/3] block"
            >
              <LuxuryVisualMedia
                imageUrl={room.imageUrl}
                alt={room.name}
                visualTheme={room.visualTheme}
                subtitle="Room Gallery"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050705]/90 via-[#050705]/25 to-transparent flex flex-col justify-end p-5">
                <h3 className="font-serif-display text-2xl text-[#F3EBDD] group-hover:text-[#E8C77E] transition-colors">
                  {room.name}
                </h3>
                <p className="text-xs text-[#BDB8AA] line-clamp-1 mt-0.5">{room.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-6">
          {ROOM_CATEGORIES.slice(8).map((room) => (
            <Link
              key={room.name}
              to={`/designs?room=${encodeURIComponent(room.slug)}`}
              className="px-4 py-2 rounded border border-[#C99A42]/30 bg-[#0A1710] text-xs text-[#E8C77E] hover:border-[#E8C77E]"
            >
              Explore {room.name} →
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 5: POPULAR INTERIOR DESIGNS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 border-b border-[#C99A42]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Signature Residences</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
              Popular Interior Designs
            </h2>
          </div>
          <Link to="/designs" className="text-xs uppercase tracking-widest text-[#E8C77E] hover:underline">
            Browse Marketplace →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {popularDesigns.map((design) => {
            const saved = isInWishlist(design.id);
            return (
              <div
                key={design.id}
                className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Link to={`/designs/${design.id}`} className="aspect-[4/3] block overflow-hidden">
                  <LuxuryVisualMedia
                    imageUrl={design.imageUrl}
                    alt={design.title}
                    visualTheme={design.visualTheme || 'photo'}
                    subtitle={`${design.roomCategory} · ${design.style}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#BDB8AA]">
                      <span>{design.roomCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{design.style}</span>
                    </div>
                    <h3 className="font-serif-display text-2xl text-[#F3EBDD] mt-1.5 leading-snug">
                      {design.title}
                    </h3>
                    <p className="text-xs text-[#BDB8AA] mt-2 line-clamp-2">{design.description}</p>
                  </div>
                  <div className="pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[11px] text-[#BDB8AA]">Est. Budget</span>
                      <span className="font-mono-tabular text-sm font-semibold text-[#E8C77E]">
                        {formatInr(design.estimatedBudgetInr)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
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
                        aria-label="Save Design"
                        className={`p-2 rounded border transition-colors ${
                          saved
                            ? 'border-[#C99A42] bg-[#C99A42]/15 text-[#E8C77E]'
                            : 'border-[#C99A42]/30 text-[#BDB8AA] hover:text-[#E8C77E]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/designs/${design.id}`}
                        className="px-4 py-2 rounded border border-[#C99A42]/45 text-xs font-medium text-[#E8C77E] hover:bg-[#10251A] whitespace-nowrap"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: SHOP OUR COLLECTION */}
      <section className="bg-[#050705] border-b border-[#C99A42]/20 py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Curated Furniture &amp; Lighting</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
                Shop Our Collection
              </h2>
            </div>
            <Link to="/shop" className="text-xs uppercase tracking-widest text-[#E8C77E] hover:underline">
              Explore All {products.length} Pieces →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden flex flex-col"
              >
                <Link to={`/shop/${product.id}`} className="aspect-[4/3] block overflow-hidden">
                  <LuxuryVisualMedia
                    imageUrl={product.imageUrl}
                    alt={product.name}
                    visualTheme={product.visualTheme || 'photo'}
                    subtitle={product.subCategory}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#BDB8AA]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.subCategory}</span>
                    </div>
                    <h3 className="font-serif-display text-xl text-[#F3EBDD] mt-1">{product.name}</h3>
                    <p className="text-xs text-[#BDB8AA] mt-1">{product.material}</p>
                  </div>
                  <div className="pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono-tabular text-base font-semibold text-[#E8C77E]">
                        {formatInr(product.priceInr)}
                      </span>
                      {product.originalPriceInr && product.originalPriceInr > product.priceInr && (
                        <span className="ml-2 text-xs font-mono-tabular text-[#BDB8AA]/60 line-through">
                          {formatInr(product.originalPriceInr)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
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
                      className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold whitespace-nowrap"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: AI ROOM DESIGNER PROMO */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 border-b border-[#C99A42]/15">
        <div className="rounded-lg border border-[#C99A42]/35 bg-[#10251A] p-8 sm:p-14 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#E8C77E]">
              <Sparkles className="w-4 h-4" />
              <span>LUXORA AI Atelier</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD] text-balance">
              See Your Dream Room Before You Create It.
            </h2>
            <p className="text-sm sm:text-base text-[#BDB8AA] max-w-2xl leading-relaxed">
              Upload a photograph of your existing room, specify your style, colour palette, and Indian Rupee budget, and let our Gemini-powered architectural studio compose a bespoke redesign concept with matching furniture from our catalog.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/ai-designer"
              className="btn-gold-gradient px-7 py-4 rounded text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Try AI Room Designer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 8 & 9: SERVICES + HOW IT WORKS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20 border-b border-[#C99A42]/15 space-y-16">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Studio Capabilities</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
                Our Interior Design Services
              </h2>
            </div>
            <Link to="/services" className="text-xs uppercase tracking-widest text-[#E8C77E] hover:underline">
              Book Consultation →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES_LIST.slice(0, 4).map((srv) => (
              <Link
                key={srv.title}
                to={`/services?service=${encodeURIComponent(srv.title)}`}
                className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] hover:border-[#E8C77E] transition-colors flex flex-col justify-between space-y-4"
              >
                <div>
                  <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{srv.title}</h3>
                  <p className="text-xs text-[#BDB8AA] mt-2 leading-relaxed">{srv.summary}</p>
                </div>
                <p className="text-[11px] text-[#E8C77E] tracking-wide">Timeline: {srv.timeline}</p>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-10">
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Client Journey</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
              How LUXORA Works
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.num} className="p-6 rounded-lg border border-[#C99A42]/20 bg-[#050705] space-y-3">
                <span className="font-mono-tabular text-xs tracking-widest text-[#C99A42]">{step.num}.</span>
                <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{step.title}</h3>
                <p className="text-xs text-[#BDB8AA] leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: TESTIMONIALS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">
              Client Stories · Demonstration Showcase
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
              Residences Transformed Across India
            </h2>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((rev) => (
            <div key={rev.id} className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4">
              <div className="flex items-center gap-1 text-[#E8C77E]">
                {Array.from({ length: Math.round(rev.rating) }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#C99A42] text-[#C99A42]" />
                ))}
              </div>
              <p className="text-sm text-[#F3EBDD]/90 leading-relaxed">“{rev.comment}”</p>
              <div className="pt-3 border-t border-[#C99A42]/15 text-xs">
                <p className="font-medium text-[#E8C77E]">{rev.authorName}</p>
                <p className="text-[#BDB8AA]">
                  {rev.city || 'India'} {rev.isDemo ? '· Sample Client Review' : '· Verified Client'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
