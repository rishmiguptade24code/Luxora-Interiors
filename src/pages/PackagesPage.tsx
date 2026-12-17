import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Info } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { IMG_MOODBOARD } from '../data/catalogSeed';
import { formatInr } from '../lib/format';

export function PackagesPage() {
  const { packages } = useCatalog();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [projectNotes, setProjectNotes] = useState<Record<string, string>>({});

  const handleSelectPackage = (pkgId: string) => {
    const pkg = packages.find((p) => p.id === pkgId);
    if (!pkg || !pkg.available) return;

    const note = projectNotes[pkgId]?.trim();
    addToCart({
      id: pkg.id,
      productId: pkg.id,
      variant: pkg.tier,
      itemType: 'package',
      title: pkg.name,
      subtitle: `${pkg.tier} · ${pkg.deliveryTimeline}`,
      priceInr: pkg.priceInr,
      imageUrl: IMG_MOODBOARD,
      visualTheme: 'photo',
      roomContext: note || pkg.includedRooms,
    });
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-10">
        <div className="border-b border-[#C99A42]/20 pb-8 max-w-3xl space-y-3">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">
            LUXORA Digital &amp; Architectural Services
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
            Interior Design Packages
          </h1>
          <p className="text-sm text-[#BDB8AA] leading-relaxed">
            Commission bespoke 2D space plans, photorealistic 3D concepts, millwork drawings, and curated material specifications crafted by LUXORA architects.
          </p>
        </div>

        {/* Important Scope Distinction Banner */}
        <div className="p-4 rounded-lg border border-[#C99A42]/30 bg-[#050705] flex items-start gap-3 text-xs text-[#BDB8AA]">
          <Info className="w-4 h-4 text-[#E8C77E] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#E8C77E]">Service Scope Notice:</strong> Design packages provide professional digital architectural blueprints, 3D visuals, material schedules, and shoppable lists. Physical furniture items and optional on-site civil/carpentry execution are ordered or contracted separately.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-lg border border-[#C99A42]/30 bg-[#0A1710] p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#C99A42]">{pkg.tier}</p>
                  <h2 className="font-serif-display text-3xl text-[#F3EBDD] mt-1">{pkg.name}</h2>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#E8C77E] mt-3">
                    {formatInr(pkg.priceInr)}
                  </p>
                  <p className="text-xs text-[#BDB8AA]">{pkg.pricingMethod}</p>
                </div>

                <p className="text-xs text-[#F3EBDD]/85 leading-relaxed">{pkg.description}</p>

                <div className="p-3.5 rounded bg-[#07130D] border border-[#C99A42]/20 text-xs space-y-1">
                  <p><span className="text-[#C99A42]">Ideal For:</span> {pkg.suitablePropertyTypes}</p>
                  <p><span className="text-[#C99A42]">Scope:</span> {pkg.includedRooms}</p>
                  <p><span className="text-[#C99A42]">Timeline:</span> {pkg.deliveryTimeline}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-[#C99A42]">Deliverables</p>
                  <ul className="space-y-1.5 text-xs text-[#F3EBDD]/90">
                    {pkg.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#C99A42] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <label className="block text-[11px] text-[#BDB8AA] mb-1">
                    Brief Property Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={projectNotes[pkg.id] || ''}
                    onChange={(e) =>
                      setProjectNotes((prev) => ({ ...prev, [pkg.id]: e.target.value }))
                    }
                    placeholder="e.g., 3BHK in Pune, possession next month"
                    className="w-full bg-[#07130D] border border-[#C99A42]/25 rounded px-3 py-2 text-xs text-[#F3EBDD]"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#C99A42]/20">
                <p className="text-[11px] text-[#BDB8AA]/80 leading-relaxed">{pkg.termsSummary}</p>
                <button
                  type="button"
                  disabled={!pkg.available}
                  onClick={() => handleSelectPackage(pkg.id)}
                  className="w-full btn-gold-gradient py-3 rounded text-xs font-semibold uppercase tracking-wider disabled:opacity-40"
                >
                  {pkg.available ? 'Select & Initiate Package' : 'Currently Unavailable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
