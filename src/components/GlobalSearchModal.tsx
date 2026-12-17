import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ROOM_CATEGORIES, SERVICES_LIST } from '../data/catalogSeed';
import { formatInr } from '../lib/format';
import { LuxuryVisualMedia } from './LuxuryVisualMedia';

export function GlobalSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products, designs, packages } = useCatalog();
  const [queryText, setQueryText] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) {
      return {
        designs: designs.slice(0, 4),
        products: products.slice(0, 4),
        packages: packages.slice(0, 2),
        rooms: ROOM_CATEGORIES.slice(0, 4),
        services: SERVICES_LIST.slice(0, 3),
      };
    }
    return {
      designs: designs
        .filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.roomCategory.toLowerCase().includes(q) ||
            d.style.toLowerCase().includes(q)
        )
        .slice(0, 5),
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.subCategory.toLowerCase().includes(q) ||
            p.material.toLowerCase().includes(q)
        )
        .slice(0, 5),
      packages: packages
        .filter((pkg) => pkg.name.toLowerCase().includes(q) || pkg.tier.toLowerCase().includes(q))
        .slice(0, 3),
      rooms: ROOM_CATEGORIES.filter((r) => r.name.toLowerCase().includes(q)).slice(0, 4),
      services: SERVICES_LIST.filter((s) => s.title.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [queryText, designs, products, packages]);

  if (!open) return null;

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-3xl bg-[#0A1710] border border-[#C99A42]/35 rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#C99A42]/20">
          <Search className="w-5 h-5 text-[#C99A42]" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search interior designs, rooms, sofas, chandeliers, marble, packages..."
            className="flex-1 bg-transparent text-sm text-[#F3EBDD] placeholder:text-[#BDB8AA]/55 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-[#BDB8AA] hover:text-[#E8C77E]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
          {/* Quick Suggestions */}
          {!queryText && (
            <div className="flex flex-wrap gap-2">
              {['Beige Living', 'White Marble Kitchen', 'Navy Bedroom', 'Pooja Room', 'Coffee Table', '2 BHK Package'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQueryText(s)}
                  className="px-3 py-1.5 rounded border border-[#C99A42]/30 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Interior Designs */}
          {results.designs.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C99A42] mb-2.5">Interior Designs</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {results.designs.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => go(`/designs/${d.id}`)}
                    className="flex items-center gap-3 text-left p-2.5 rounded border border-[#C99A42]/20 bg-[#07130D] hover:border-[#E8C77E] transition-colors"
                  >
                    <div className="w-14 h-11 rounded overflow-hidden shrink-0 border border-[#C99A42]/20">
                      <LuxuryVisualMedia imageUrl={d.imageUrl} alt={d.title} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F3EBDD] truncate">{d.title}</p>
                      <p className="text-xs text-[#BDB8AA] truncate">
                        {d.roomCategory} · {d.style} · Est. {formatInr(d.estimatedBudgetInr)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Furniture & Decor */}
          {results.products.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C99A42] mb-2.5">Furniture &amp; Decor</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {results.products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go(`/shop/${p.id}`)}
                    className="flex items-center gap-3 text-left p-2.5 rounded border border-[#C99A42]/20 bg-[#07130D] hover:border-[#E8C77E] transition-colors"
                  >
                    <div className="w-14 h-11 rounded overflow-hidden shrink-0 border border-[#C99A42]/20">
                      <LuxuryVisualMedia imageUrl={p.imageUrl} alt={p.name} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F3EBDD] truncate">{p.name}</p>
                      <p className="text-xs text-[#BDB8AA] truncate">
                        {p.subCategory} · <span className="font-mono-tabular text-[#E8C77E]">{formatInr(p.priceInr)}</span>
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Room Categories, Packages & Services */}
          {(results.rooms.length > 0 || results.packages.length > 0 || results.services.length > 0) && (
            <div className="grid sm:grid-cols-2 gap-4">
              {results.packages.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#C99A42] mb-2">Design Packages</p>
                  <div className="space-y-2">
                    {results.packages.map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => go('/packages')}
                        className="w-full text-left p-2.5 rounded border border-[#C99A42]/20 bg-[#07130D] hover:border-[#E8C77E]"
                      >
                        <p className="text-sm text-[#F3EBDD]">{pkg.name}</p>
                        <p className="text-xs text-[#E8C77E] font-mono-tabular">{formatInr(pkg.priceInr)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {results.services.length > 0 && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#C99A42] mb-2">Interior Services</p>
                  <div className="space-y-2">
                    {results.services.map((srv) => (
                      <button
                        key={srv.title}
                        type="button"
                        onClick={() => go('/services')}
                        className="w-full text-left p-2.5 rounded border border-[#C99A42]/20 bg-[#07130D] hover:border-[#E8C77E]"
                      >
                        <p className="text-sm text-[#F3EBDD]">{srv.title}</p>
                        <p className="text-xs text-[#BDB8AA]">{srv.timeline}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
