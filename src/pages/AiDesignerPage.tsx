import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Bookmark, Sparkles, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import {
  BUDGET_RANGES,
  COLOUR_PALETTES,
  INTERIOR_STYLES,
  ROOM_CATEGORIES,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatInr } from '../lib/format';
import type { AiDesignConcept } from '../types/luxora';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

export function AiDesignerPage() {
  const { user, openAuthModal } = useAuth();
  const { products } = useCatalog();
  const { addToCart, addToast } = useCart();

  const [roomCategory, setRoomCategory] = useState<string>('Bedroom');
  const [style, setStyle] = useState<string>('Luxury Contemporary');
  const [colourPalette, setColourPalette] = useState<string>('Beige and Cream');
  const [dimensions, setDimensions] = useState('12 ft × 14 ft (168 sq.ft)');
  const [budget, setBudget] = useState('₹1,00,000–₹3,00,000');
  const [instructions, setInstructions] = useState(
    'Redesign my bedroom in a luxurious modern style with warm beige walls, wooden furniture, golden lights and a spacious wardrobe.'
  );
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [attemptImageGen, setAttemptImageGen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AiDesignConcept | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      addToast('Please select a room photograph under 4 MB.', 'error');
      return;
    }
    setUploadedMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/room-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCategory,
          style,
          colourPalette,
          dimensions,
          budget,
          instructions,
          imageBase64: uploadedPreview,
          imageMimeType: uploadedMime,
          generateImage: attemptImageGen,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Room Designer request failed.');
      }

      const c = data.concept || {};
      setResult({
        title: c.title || `${style} ${roomCategory} Concept`,
        roomCategory,
        style,
        colourPalette,
        dimensions,
        budget,
        instructions,
        conceptSummary: c.conceptSummary || '',
        architecturalPreservationNote: c.architecturalPreservationNote || '',
        colourPaletteBreakdown: Array.isArray(c.colourPaletteBreakdown) ? c.colourPaletteBreakdown : [],
        materials: Array.isArray(c.materials) ? c.materials : [],
        furnitureRecommendations: Array.isArray(c.furnitureRecommendations) ? c.furnitureRecommendations : [],
        lightingSuggestions: c.lightingSuggestions || '',
        estimatedCostInr: Number(c.estimatedCostInr || 185000),
        recommendedCategories: Array.isArray(c.recommendedCategories) ? c.recommendedCategories : [],
        hasGeneratedImage: Boolean(data.generatedImageDataUrl),
        generatedImageDataUrl: data.generatedImageDataUrl || null,
        imageNotice: data.imageNotice,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate room design concept.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAiDesign = async () => {
    if (!result) return;
    if (!user) {
      addToast('Sign in to save AI room designs to your account.', 'info');
      openAuthModal('login');
      return;
    }
    setSaving(true);
    const id = `ai_${Date.now()}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'ai_designs', id), {
        userId: user.uid,
        title: result.title.slice(0, 150),
        roomCategory: result.roomCategory,
        style: result.style,
        colourPalette: result.colourPalette,
        dimensions: result.dimensions,
        budget: result.budget,
        instructions: result.instructions.slice(0, 950),
        conceptSummary: result.conceptSummary.slice(0, 4800),
        estimatedCostInr: result.estimatedCostInr,
        hasGeneratedImage: result.hasGeneratedImage,
        materials: result.materials.slice(0, 15),
        furnitureRecommendations: result.furnitureRecommendations.slice(0, 15),
        lightingSuggestions: (result.lightingSuggestions || '').slice(0, 750),
        createdAt: serverTimestamp(),
      });
      addToast('AI design concept saved to your Dashboard.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/ai_designs/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const relatedProducts = useMemo(() => {
    const roomMatch = products.filter(
      (p) =>
        p.roomType.toLowerCase().includes(roomCategory.toLowerCase().split(' ')[0]) ||
        p.category.toLowerCase().includes(roomCategory.toLowerCase().split(' ')[0])
    );
    return (roomMatch.length > 0 ? roomMatch : products).slice(0, 4);
  }, [products, roomCategory]);

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-10">
        <div className="border-b border-[#C99A42]/20 pb-6">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#C99A42]">
            <Sparkles className="w-4 h-4" />
            <span>LUXORA AI Studio</span>
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] mt-2">
            Design Your Space With AI
          </h1>
          <p className="text-sm text-[#BDB8AA] mt-2 max-w-2xl">
            Upload a photograph of your room and let LUXORA AI analyze its layout, windows, and spatial geometry to craft a tailored luxury redesign concept and furniture list.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-5 rounded-lg border border-[#C99A42]/30 bg-[#0A1710] p-6 space-y-5"
          >
            <div>
              <label className="block text-xs text-[#BDB8AA] mb-2">
                1. Upload Existing Room Photograph (Optional)
              </label>
              <label className="flex flex-col items-center justify-center border border-dashed border-[#C99A42]/45 rounded-lg p-5 bg-[#07130D] cursor-pointer hover:border-[#E8C77E]">
                {uploadedPreview ? (
                  <img
                    src={uploadedPreview}
                    alt="Uploaded Room"
                    className="max-h-44 rounded object-contain mb-2"
                  />
                ) : (
                  <Upload className="w-6 h-6 text-[#C99A42] mb-2" />
                )}
                <span className="text-xs text-[#F3EBDD]">
                  {uploadedPreview ? 'Click to replace room photo' : 'Upload JPG / PNG room photo'}
                </span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#BDB8AA] mb-1">2. Room Category</label>
                <select
                  value={roomCategory}
                  onChange={(e) => setRoomCategory(e.target.value)}
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                >
                  {ROOM_CATEGORIES.map((r) => (
                    <option key={r.name} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#BDB8AA] mb-1">3. Interior Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                >
                  {INTERIOR_STYLES.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#BDB8AA] mb-1">4. Colour Palette</label>
                <select
                  value={colourPalette}
                  onChange={(e) => setColourPalette(e.target.value)}
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                >
                  {COLOUR_PALETTES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#BDB8AA] mb-1">5. Budget Range (INR)</label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b.label} value={b.label}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-[#BDB8AA] mb-1">6. Room Dimensions</label>
              <input
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="e.g., 12 ft × 14 ft (168 sq.ft)"
                className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
              />
            </div>

            <div className="text-xs">
              <label className="block text-[#BDB8AA] mb-1">7. Custom Instructions</label>
              <textarea
                rows={4}
                required
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded p-3 text-[#F3EBDD]"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#BDB8AA] cursor-pointer">
              <input
                type="checkbox"
                checked={attemptImageGen}
                onChange={(e) => setAttemptImageGen(e.target.checked)}
                className="mt-0.5 accent-[#C99A42]"
              />
              <span>
                Also attempt photorealistic AI image rendering (requires billing-enabled Gemini API key; falls back cleanly to structured text concept if unavailable).
              </span>
            </label>

            {error && (
              <div className="p-3 rounded border border-red-400/40 bg-red-950/40 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gold-gradient py-3.5 rounded text-xs font-semibold uppercase tracking-wider"
            >
              {loading ? 'Composing Your AI Room Concept...' : 'Generate Room Design Concept'}
            </button>
          </form>

          {/* Result Panel */}
          <div className="lg:col-span-7 space-y-6">
            {!result ? (
              <div className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] p-10 text-center space-y-3">
                <Sparkles className="w-8 h-8 text-[#C99A42] mx-auto" />
                <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                  Ready to Visualize Your Space
                </h2>
                <p className="text-sm text-[#BDB8AA] max-w-lg mx-auto">
                  Enter your room dimensions, preferred style, and instructions on the left to generate a bespoke LUXORA architectural design blueprint with INR cost estimation and matching furniture.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-[#C99A42]/35 bg-[#0A1710] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#C99A42]/20 pb-5">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#C99A42]">
                      {result.roomCategory} · {result.style}
                    </p>
                    <h2 className="font-serif-display text-3xl text-[#F3EBDD] mt-1">
                      {result.title}
                    </h2>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#BDB8AA]">Estimated Project Budget</p>
                    <p className="font-mono-tabular text-2xl font-semibold text-[#E8C77E]">
                      {formatInr(result.estimatedCostInr)}
                    </p>
                  </div>
                </div>

                {/* Generated Image OR Clearly Labelled Text-Based Design Concept */}
                {result.generatedImageDataUrl ? (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-widest text-[#E8C77E]">
                      AI Redesigned Room Preview
                    </p>
                    <img
                      src={result.generatedImageDataUrl}
                      alt={result.title}
                      className="w-full rounded-lg border border-[#C99A42]/40 object-cover"
                    />
                  </div>
                ) : (
                  <div className="p-4 rounded border border-[#C99A42]/35 bg-[#050705] text-xs text-[#E8C77E]">
                    <p className="font-semibold uppercase tracking-wider mb-1">
                      Text-Based Architectural Design Concept
                    </p>
                    <p className="text-[#BDB8AA]">
                      {result.imageNotice ||
                        'Photographic AI image generation is not enabled for the current key tier. Below is your complete structured architectural redesign specification.'}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="font-serif-display text-2xl text-[#E8C77E]">Design Concept</h3>
                  <p className="text-sm text-[#F3EBDD]/90 leading-relaxed">{result.conceptSummary}</p>
                </div>

                {result.architecturalPreservationNote && (
                  <div className="p-4 rounded border border-[#C99A42]/20 bg-[#07130D] text-xs">
                    <p className="text-[#C99A42] uppercase tracking-wider mb-1">
                      Spatial &amp; Layout Preservation
                    </p>
                    <p className="text-[#BDB8AA] leading-relaxed">
                      {result.architecturalPreservationNote}
                    </p>
                  </div>
                )}

                {result.colourPaletteBreakdown && result.colourPaletteBreakdown.length > 0 && (
                  <div>
                    <h3 className="font-serif-display text-xl text-[#E8C77E] mb-3">
                      Colour Palette Breakdown
                    </h3>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {result.colourPaletteBreakdown.map((sw, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded border border-[#C99A42]/20 bg-[#07130D] flex items-center gap-3 text-xs"
                        >
                          <span
                            className="w-8 h-8 rounded-full border border-[#C99A42]/40 shrink-0"
                            style={{ backgroundColor: sw.hex || '#10251A' }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-[#F3EBDD] truncate">{sw.name}</p>
                            <p className="text-[#BDB8AA] truncate">{sw.application}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-6 text-xs">
                  <div>
                    <h3 className="font-serif-display text-xl text-[#E8C77E] mb-2">
                      Material Specifications
                    </h3>
                    <ul className="space-y-1.5 text-[#F3EBDD]/90">
                      {result.materials.map((m, i) => (
                        <li key={i}>· {m}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-serif-display text-xl text-[#E8C77E] mb-2">
                      Furniture Recommendations
                    </h3>
                    <ul className="space-y-1.5 text-[#F3EBDD]/90">
                      {result.furnitureRecommendations.map((f, i) => (
                        <li key={i}>· {f}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="text-xs">
                  <h3 className="font-serif-display text-xl text-[#E8C77E] mb-1">
                    Lighting Suggestions
                  </h3>
                  <p className="text-[#BDB8AA] leading-relaxed">{result.lightingSuggestions}</p>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-[#C99A42]/20">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveAiDesign()}
                    className="btn-gold-gradient px-5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Design'}</span>
                  </button>
                  <Link
                    to="/packages"
                    className="px-5 py-2.5 rounded border border-[#C99A42]/50 text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A]"
                  >
                    Purchase Design Service
                  </Link>
                  <Link
                    to={`/services?room=${encodeURIComponent(result.roomCategory)}&style=${encodeURIComponent(result.style)}`}
                    className="px-5 py-2.5 rounded border border-[#C99A42]/30 text-xs text-[#F3EBDD] hover:border-[#E8C77E]"
                  >
                    Book Consultation
                  </Link>
                </div>
              </div>
            )}

            {/* Related Store Products */}
            <div className="space-y-4">
              <h3 className="font-serif-display text-2xl text-[#F3EBDD]">
                Matching Pieces From LUXORA Store
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {relatedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] flex gap-4 items-center"
                  >
                    <Link to={`/shop/${p.id}`} className="w-20 h-20 rounded overflow-hidden shrink-0">
                      <LuxuryVisualMedia imageUrl={p.imageUrl} alt={p.name} visualTheme={p.visualTheme} />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/shop/${p.id}`}
                        className="font-serif-display text-lg text-[#F3EBDD] hover:text-[#E8C77E] block truncate"
                      >
                        {p.name}
                      </Link>
                      <p className="font-mono-tabular text-xs text-[#E8C77E] mt-0.5">
                        {formatInr(p.priceInr)}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            id: p.id,
                            itemType: 'product',
                            title: p.name,
                            subtitle: p.category,
                            priceInr: p.priceInr,
                            imageUrl: p.imageUrl,
                            visualTheme: p.visualTheme,
                          })
                        }
                        className="mt-2 text-xs text-[#E8C77E] underline"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
