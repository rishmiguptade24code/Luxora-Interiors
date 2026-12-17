import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Columns3, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { COLOUR_PALETTES, INTERIOR_STYLES } from '../data/catalogSeed';
import { formatInr } from '../lib/format';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

const ROOM_TABS = [
  'All',
  'Living Room',
  'Bedroom',
  'Modular Kitchen',
  'Dining Room',
  'Bathroom',
  'Balcony',
  'Home Office',
  'Kids Room',
  'Pooja Room',
  'Walk-in Wardrobe',
  'Complete Home',
];

const HOME_SIZES = ['All', '1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Villa'];

export function DesignsPage() {
  const { designs } = useCatalog();
  const { toggleWishlist, isInWishlist, compareDesignIds, toggleCompareDesign } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialRoom = searchParams.get('room') || 'All';
  const initialStyle = searchParams.get('style') || 'All';
  const [selectedRoom, setSelectedRoom] = useState(initialRoom);
  const [selectedStyle, setSelectedStyle] = useState(initialStyle);
  const [selectedColour, setSelectedColour] = useState('All');
  const [selectedHomeSize, setSelectedHomeSize] = useState('All');
  const [selectedBudget, setSelectedBudget] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [compareOpen, setCompareOpen] = useState(false);

  const handleRoomTab = (room: string) => {
    setSelectedRoom(room);
    if (room === 'All') {
      searchParams.delete('room');
    } else {
      searchParams.set('room', room);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const resetAll = () => {
    handleRoomTab('All');
    setSelectedStyle('All');
    setSelectedColour('All');
    setSelectedHomeSize('All');
    setSelectedBudget('All');
    setSearchText('');
  };

  const filtered = useMemo(() => {
    const matched = designs.filter((d) => {
      if (selectedRoom !== 'All' && d.roomCategory !== selectedRoom) return false;
      if (selectedStyle !== 'All' && d.style !== selectedStyle) return false;
      if (selectedColour !== 'All' && d.colourPalette !== selectedColour) return false;
      if (
        selectedHomeSize !== 'All' &&
        !d.propertySuitability.toLowerCase().includes(selectedHomeSize.toLowerCase())
      ) {
        return false;
      }
      if (selectedBudget === 'under1L' && d.estimatedBudgetInr >= 100000) return false;
      if (
        selectedBudget === '1Lto3L' &&
        (d.estimatedBudgetInr < 100000 || d.estimatedBudgetInr > 300000)
      )
        return false;
      if (
        selectedBudget === '3Lto5L' &&
        (d.estimatedBudgetInr < 300000 || d.estimatedBudgetInr > 500000)
      )
        return false;
      if (selectedBudget === 'above5L' && d.estimatedBudgetInr <= 500000) return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const hay = `${d.title} ${d.subCategory} ${d.style} ${d.colourPalette} ${d.description} ${d.materials.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      const aPhoto = a.imageUrl && !a.imageUrl.startsWith('atelier://') ? 1 : 0;
      const bPhoto = b.imageUrl && !b.imageUrl.startsWith('atelier://') ? 1 : 0;
      if (aPhoto !== bPhoto) return bPhoto - aPhoto;
      return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
    });
  }, [
    designs,
    selectedRoom,
    selectedStyle,
    selectedColour,
    selectedHomeSize,
    selectedBudget,
    searchText,
  ]);

  const compareDesigns = useMemo(
    () => designs.filter((d) => compareDesignIds.includes(d.id)),
    [designs, compareDesignIds]
  );

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#C99A42]/20 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">
              Interior Design Marketplace
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
              Explore Distinct Room-Wise Interiors
            </h1>
            <p className="text-sm text-[#BDB8AA]">
              Browse 15 architectural styles across beige, navy, white marble, terracotta, pastel, wood and obsidian palettes—each linked via Shop This Look.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {compareDesignIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="px-4 py-2.5 rounded border border-[#C99A42] bg-[#10251A] text-xs font-medium text-[#E8C77E] inline-flex items-center gap-2"
              >
                <Columns3 className="w-4 h-4" />
                <span>Compare ({compareDesignIds.length})</span>
              </button>
            )}
            <Link
              to="/design-your-home"
              className="btn-gold-gradient px-5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider"
            >
              Personalize For My Home
            </Link>
          </div>
        </div>

        {/* Room Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {ROOM_TABS.map((room) => (
            <button
              key={room}
              type="button"
              onClick={() => handleRoomTab(room)}
              className={`px-4 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedRoom === room
                  ? 'btn-gold-gradient'
                  : 'bg-[#0A1710] border border-[#C99A42]/25 text-[#BDB8AA] hover:text-[#F3EBDD]'
              }`}
            >
              {room}
            </button>
          ))}
        </div>

        {/* Expanded Filter Bar: Style, Colour, Home Size, Budget, Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 p-4 rounded-lg border border-[#C99A42]/20 bg-[#050705]">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#C99A42] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search beige living, matte black kitchen, pooja..."
              className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded pl-10 pr-3 py-2 text-xs text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
            />
          </div>

          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
          >
            <option value="All">All 15 Interior Styles</option>
            {INTERIOR_STYLES.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={selectedColour}
            onChange={(e) => setSelectedColour(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
          >
            <option value="All">All Colour Palettes</option>
            {COLOUR_PALETTES.filter((c) => c.name !== 'Custom Palette').map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedHomeSize}
            onChange={(e) => setSelectedHomeSize(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
          >
            {HOME_SIZES.map((hs) => (
              <option key={hs} value={hs}>
                {hs === 'All' ? 'All Home Sizes' : hs}
              </option>
            ))}
          </select>

          <select
            value={selectedBudget}
            onChange={(e) => setSelectedBudget(e.target.value)}
            className="bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD] focus:outline-none focus:border-[#E8C77E]"
          >
            <option value="All">All Budgets (INR)</option>
            <option value="under1L">Under ₹1,00,000</option>
            <option value="1Lto3L">₹1,00,000 – ₹3,00,000</option>
            <option value="3Lto5L">₹3,00,000 – ₹5,00,000</option>
            <option value="above5L">Above ₹5,00,000</option>
          </select>
        </div>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#BDB8AA]">
          <p>
            Showing <span className="font-mono-tabular text-[#E8C77E]">{filtered.length}</span> of {designs.length} distinct room designs
          </p>
          {(selectedRoom !== 'All' ||
            selectedStyle !== 'All' ||
            selectedColour !== 'All' ||
            selectedHomeSize !== 'All' ||
            selectedBudget !== 'All' ||
            searchText) && (
            <button type="button" onClick={resetAll} className="text-[#E8C77E] hover:underline">
              Clear Active Filters
            </button>
          )}
        </div>

        {/* Design Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-lg border border-[#C99A42]/20 bg-[#0A1710] space-y-3">
            <p className="font-serif-display text-2xl text-[#F3EBDD]">No designs match those filters</p>
            <p className="text-xs text-[#BDB8AA]">Try clearing a style, colour, or budget filter to view all collections.</p>
            <button
              type="button"
              onClick={resetAll}
              className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((design) => {
              const saved = isInWishlist(design.id);
              const compared = compareDesignIds.includes(design.id);
              const paletteMeta = COLOUR_PALETTES.find((p) => p.name === design.colourPalette);
              return (
                <div
                  key={design.id}
                  className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden flex flex-col"
                >
                  <Link to={`/designs/${design.id}`} className="aspect-[4/3] block overflow-hidden">
                    <LuxuryVisualMedia
                      imageUrl={design.imageUrl}
                      alt={design.title}
                      visualTheme={design.visualTheme || 'photo'}
                      subtitle={design.subCategory}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#BDB8AA]">
                        <span>{design.roomCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span>{design.style}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{design.minAreaSqFt}–{design.maxAreaSqFt} sq.ft</span>
                      </div>
                      <h2 className="font-serif-display text-2xl text-[#F3EBDD] mt-1.5 leading-snug">
                        {design.title}
                      </h2>
                      <p className="text-xs text-[#BDB8AA] mt-2 line-clamp-2">{design.description}</p>

                      {paletteMeta && (
                        <div className="flex items-center gap-2 mt-3">
                          <div className="flex -space-x-1">
                            {paletteMeta.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="w-3.5 h-3.5 rounded-full border border-white/30"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-[#BDB8AA]">{design.colourPalette}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[11px] text-[#BDB8AA]">Est. Project Budget</span>
                        <span className="font-mono-tabular text-sm font-semibold text-[#E8C77E]">
                          {formatInr(design.estimatedBudgetInr)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompareDesign(design.id)}
                          title="Compare Design"
                          className={`p-2 rounded border text-xs ${
                            compared
                              ? 'border-[#C99A42] bg-[#C99A42]/20 text-[#E8C77E]'
                              : 'border-[#C99A42]/30 text-[#BDB8AA] hover:text-[#E8C77E]'
                          }`}
                        >
                          <Columns3 className="w-4 h-4" />
                        </button>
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
                          title="Save Design"
                          className={`p-2 rounded border ${
                            saved
                              ? 'border-[#C99A42] bg-[#C99A42]/20 text-[#E8C77E]'
                              : 'border-[#C99A42]/30 text-[#BDB8AA] hover:text-[#E8C77E]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/designs/${design.id}`}
                          className="px-3.5 py-2 rounded border border-[#C99A42]/45 text-xs font-medium text-[#E8C77E] hover:bg-[#10251A] whitespace-nowrap"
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
        )}
      </div>

      {/* Compare Modal */}
      {compareOpen && compareDesigns.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-[#0A1710] border border-[#C99A42]/40 rounded-lg max-h-[85vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#C99A42]/20 mb-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Compare Interior Designs</h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="text-[#BDB8AA] hover:text-[#E8C77E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {compareDesigns.map((d) => (
                <div key={d.id} className="p-4 rounded border border-[#C99A42]/25 bg-[#07130D] space-y-3 text-xs">
                  <div className="aspect-[4/3] rounded overflow-hidden">
                    <LuxuryVisualMedia imageUrl={d.imageUrl} alt={d.title} visualTheme={d.visualTheme} />
                  </div>
                  <h3 className="font-serif-display text-xl text-[#F3EBDD]">{d.title}</h3>
                  <p><span className="text-[#C99A42]">Room:</span> {d.roomCategory}</p>
                  <p><span className="text-[#C99A42]">Style:</span> {d.style}</p>
                  <p><span className="text-[#C99A42]">Palette:</span> {d.colourPalette}</p>
                  <p><span className="text-[#C99A42]">Dimensions:</span> {d.recommendedDimensions}</p>
                  <p><span className="text-[#C99A42]">Est. Budget:</span> <span className="font-mono-tabular text-[#E8C77E]">{formatInr(d.estimatedBudgetInr)}</span></p>
                  <p><span className="text-[#C99A42]">Materials:</span> {d.materials.slice(0, 3).join(', ')}</p>
                  <div className="flex gap-2 pt-2">
                    <Link
                      to={`/designs/${d.id}`}
                      onClick={() => setCompareOpen(false)}
                      className="flex-1 text-center btn-gold-gradient py-2 rounded font-semibold"
                    >
                      Open Design
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompareDesign(d.id)}
                      className="px-3 py-2 rounded border border-[#C99A42]/30 text-[#BDB8AA]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
