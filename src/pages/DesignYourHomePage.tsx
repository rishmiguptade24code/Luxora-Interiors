import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Bookmark, Check, ChevronLeft, ChevronRight, Columns3, Info, Ruler, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import {
  BHK_CONFIGS,
  BUDGET_RANGES,
  COLOUR_PALETTES,
  INTERIOR_STYLES,
  PROPERTY_TYPES,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatInr } from '../lib/format';
import type { RoomSpecification } from '../types/luxora';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

const STEP_LABELS = [
  'Property',
  'Configuration',
  'Rooms',
  'Dimensions',
  'Style',
  'Palette',
  'Budget',
  'Preferences',
  'Recommendations',
];

const SCOPE_OPTIONS = [
  'Entire Home',
  'Living Room Only',
  'Bedroom Only',
  'Kitchen Only',
  'Bathroom Only',
  'Dining Room Only',
  'Multiple Rooms',
  'Custom Selection',
];

const ALL_ROOM_TYPES = [
  { key: 'Living Room', defaultLen: 16, defaultWid: 14 },
  { key: 'Bedroom', defaultLen: 14, defaultWid: 12 },
  { key: 'Modular Kitchen', defaultLen: 11, defaultWid: 9 },
  { key: 'Dining Room', defaultLen: 12, defaultWid: 10 },
  { key: 'Bathroom', defaultLen: 8, defaultWid: 6 },
  { key: 'Balcony', defaultLen: 12, defaultWid: 5 },
  { key: 'Home Office', defaultLen: 11, defaultWid: 10 },
  { key: 'Kids Room', defaultLen: 12, defaultWid: 10 },
  { key: 'Pooja Room', defaultLen: 6, defaultWid: 5 },
  { key: 'Walk-in Wardrobe', defaultLen: 10, defaultWid: 8 },
];

function buildRoomSpec(roomType: string, label?: string): RoomSpecification {
  const meta = ALL_ROOM_TYPES.find((r) => r.key === roomType) || { defaultLen: 12, defaultWid: 10 };
  return {
    id: `${roomType.toLowerCase().replace(/\s+/g, '_')}_${Math.random().toString(36).slice(2, 6)}`,
    roomName: label || roomType,
    roomType,
    lengthFt: meta.defaultLen,
    widthFt: meta.defaultWid,
    heightFt: 10,
    areaSqFt: meta.defaultLen * meta.defaultWid,
    doors: 1,
    windows: 1,
    existingFurniture: '',
    requirements: '',
  };
}

export function DesignYourHomePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const { designs } = useCatalog();
  const { toggleWishlist, isInWishlist, toggleCompareDesign, compareDesignIds, addToast } = useCart();

  const [step, setStep] = useState(1);
  const [propertyType, setPropertyType] = useState<string>('Apartment');
  const [bhkConfig, setBhkConfig] = useState<string>('2 BHK');
  const [scope, setScope] = useState<string>(
    searchParams.get('mode') === 'single' ? 'Living Room Only' : 'Entire Home'
  );
  const [rooms, setRooms] = useState<RoomSpecification[]>([
    buildRoomSpec('Living Room', 'Living Room'),
    buildRoomSpec('Bedroom', 'Master Bedroom'),
    buildRoomSpec('Modular Kitchen', 'Modular Kitchen'),
  ]);
  const [selectedStyle, setSelectedStyle] = useState<string>('Luxury Contemporary');
  const [selectedPalette, setSelectedPalette] = useState<string>('Beige and Cream');
  const [budgetLabel, setBudgetLabel] = useState<string>('₹3,00,000–₹5,00,000');
  const [customBudgetInr, setCustomBudgetInr] = useState<number>(400000);
  const [instructions, setInstructions] = useState('');
  const [uploadedRefs, setUploadedRefs] = useState<string[]>([]);
  const [showGuide, setShowGuide] = useState(false);
  const [refineRoomFilter, setRefineRoomFilter] = useState('All');
  const [savingProject, setSavingProject] = useState(false);

  // Sync rooms intelligently when scope or BHK changes
  useEffect(() => {
    if (scope === 'Living Room Only') {
      setRooms([buildRoomSpec('Living Room', 'Living Room')]);
    } else if (scope === 'Bedroom Only') {
      setRooms([buildRoomSpec('Bedroom', 'Master Bedroom')]);
    } else if (scope === 'Kitchen Only') {
      setRooms([buildRoomSpec('Modular Kitchen', 'Modular Kitchen')]);
    } else if (scope === 'Bathroom Only') {
      setRooms([buildRoomSpec('Bathroom', 'Primary Bathroom')]);
    } else if (scope === 'Dining Room Only') {
      setRooms([buildRoomSpec('Dining Room', 'Dining Room')]);
    } else if (scope === 'Entire Home') {
      const next: RoomSpecification[] = [
        buildRoomSpec('Living Room', 'Living Room'),
        buildRoomSpec('Modular Kitchen', 'Modular Kitchen'),
        buildRoomSpec('Bedroom', 'Master Bedroom'),
      ];
      if (bhkConfig === '2 BHK' || bhkConfig === '3 BHK' || bhkConfig === '4 BHK' || bhkConfig === '5 BHK') {
        next.push(buildRoomSpec('Bedroom', 'Second Bedroom'));
        next.push(buildRoomSpec('Bathroom', 'Primary Bathroom'));
      }
      if (bhkConfig === '3 BHK' || bhkConfig === '4 BHK' || bhkConfig === '5 BHK') {
        next.push(buildRoomSpec('Dining Room', 'Dining Area'));
      }
      if (bhkConfig === '4 BHK' || bhkConfig === '5 BHK') {
        next.push(buildRoomSpec('Home Office', 'Study / Home Office'));
      }
      setRooms(next);
    }
  }, [scope, bhkConfig]);

  const toggleRoomTypeInList = (roomType: string) => {
    const exists = rooms.some((r) => r.roomType === roomType);
    if (exists) {
      if (rooms.length === 1) {
        addToast('Keep at least one room selected.', 'info');
        return;
      }
      setRooms((prev) => prev.filter((r) => r.roomType !== roomType));
    } else {
      setRooms((prev) => [...prev, buildRoomSpec(roomType)]);
    }
  };

  const updateRoomField = (id: string, field: keyof RoomSpecification, value: string | number) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        if (field === 'lengthFt' || field === 'widthFt') {
          updated.areaSqFt = Math.round(Number(updated.lengthFt || 0) * Number(updated.widthFt || 0));
        }
        return updated;
      })
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files)
      .slice(0, 4)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setUploadedRefs((prev) => [...prev.slice(-3), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const budgetMaxInr = useMemo(() => {
    if (budgetLabel === 'Custom Budget') return customBudgetInr;
    return BUDGET_RANGES.find((b) => b.label === budgetLabel)?.max || 500000;
  }, [budgetLabel, customBudgetInr]);

  const validateStepBeforeAdvance = (targetStep: number): boolean => {
    if (targetStep <= step) return true;
    if (step === 3 && rooms.length === 0) {
      addToast('Please select at least one room to design.', 'error');
      return false;
    }
    if ((step === 4 || targetStep > 4) && step <= 4) {
      for (const r of rooms) {
        if (!r.roomName.trim()) {
          addToast('Please enter a name for every selected room.', 'error');
          return false;
        }
        if (!Number.isFinite(r.lengthFt) || r.lengthFt < 3 || !Number.isFinite(r.widthFt) || r.widthFt < 3) {
          addToast(`Room "${r.roomName}" must have length and width of at least 3 ft.`, 'error');
          return false;
        }
        if (!Number.isFinite(r.areaSqFt) || r.areaSqFt < 15) {
          addToast(`Room "${r.roomName}" area must be at least 15 sq.ft.`, 'error');
          return false;
        }
      }
    }
    if ((step === 7 || targetStep > 7) && step <= 7) {
      if (budgetLabel === 'Custom Budget' && (!Number.isFinite(customBudgetInr) || customBudgetInr < 25000)) {
        addToast('Custom budget must be at least ₹25,000.', 'error');
        return false;
      }
    }
    return true;
  };

  const goToStep = (targetStep: number) => {
    if (!validateStepBeforeAdvance(targetStep)) return;
    setStep(Math.min(9, Math.max(1, targetStep)));
  };

  // Personalized Scoring & Matching Algorithm based strictly on customer selections + instructions
  const matchedDesigns = useMemo(() => {
    const selectedRoomTypes = new Set(rooms.map((r) => r.roomType));
    const avgArea =
      rooms.reduce((sum, r) => sum + (r.areaSqFt || 150), 0) / Math.max(1, rooms.length);
    const instructionTokens = instructions
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);

    return designs
      .map((design) => {
        let score = 0;
        const reasons: string[] = [];

        if (selectedRoomTypes.has(design.roomCategory)) {
          score += 45;
          reasons.push(`Fits your ${design.roomCategory}`);
        }
        if (design.style === selectedStyle) {
          score += 30;
          reasons.push(`${selectedStyle} aesthetic`);
        }
        if (design.colourPalette === selectedPalette) {
          score += 20;
          reasons.push(`${selectedPalette} palette`);
        }
        if (design.estimatedBudgetInr <= budgetMaxInr * 1.15) {
          score += 15;
          reasons.push('Aligned with your budget');
        }
        if (avgArea >= design.minAreaSqFt * 0.8 && avgArea <= design.maxAreaSqFt * 1.25) {
          score += 10;
          reasons.push('Proportioned to your room dimensions');
        }
        if (design.propertySuitability.toLowerCase().includes(bhkConfig.toLowerCase())) {
          score += 8;
        }
        if (instructionTokens.length > 0) {
          const hay = `${design.title} ${design.description} ${design.materials.join(' ')} ${design.colourPalette}`.toLowerCase();
          const hits = instructionTokens.filter((tok) => hay.includes(tok));
          if (hits.length > 0) {
            score += Math.min(18, hits.length * 6);
            reasons.push('Matches your custom brief');
          }
        }

        return { design, score, reasons };
      })
      .filter((item) => {
        if (refineRoomFilter !== 'All' && item.design.roomCategory !== refineRoomFilter) return false;
        return selectedRoomTypes.has(item.design.roomCategory) || item.score >= 30;
      })
      .sort((a, b) => b.score - a.score);
  }, [designs, rooms, selectedStyle, selectedPalette, budgetMaxInr, bhkConfig, refineRoomFilter, instructions]);

  const handleSaveProject = async (selectedDesignId?: string) => {
    if (!user) {
      addToast('Sign in to save your personalized home design project.', 'info');
      openAuthModal('login');
      return;
    }
    setSavingProject(true);
    const projectId = `proj_${user.uid}_${Date.now()}`;
    const totalAreaSqFt = rooms.reduce((s, r) => s + (r.areaSqFt || 0), 0);
    const refPhotoNote =
      uploadedRefs.length > 0 ? ` [${uploadedRefs.length} reference photo(s) attached during session]` : '';
    const mergedInstructions = `${instructions.trim()}${refPhotoNote}`.trim().slice(0, 1800);
    try {
      await setDoc(doc(db, 'design_projects', projectId), {
        userId: user.uid,
        projectTitle: `${bhkConfig} ${propertyType} — ${selectedStyle}`,
        propertyType,
        bhkConfig,
        scope,
        rooms: rooms.slice(0, 15),
        style: selectedStyle,
        colourPalette: selectedPalette,
        budgetRange: budgetLabel,
        budgetMaxInr,
        customInstructions: mergedInstructions,
        selectedDesignId: selectedDesignId || '',
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const homeProfileId = `home_${user.uid}_${Date.now()}`;
      await setDoc(doc(db, 'users', user.uid, 'home_profiles', homeProfileId), {
        userId: user.uid,
        name: `${bhkConfig} ${propertyType}`,
        propertyType,
        bhkConfig,
        preferredStyle: selectedStyle,
        colourPalette: selectedPalette,
        budgetRange: budgetLabel,
        roomsCount: rooms.length,
        totalAreaSqFt,
        notes: instructions.slice(0, 900),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      addToast('Your personalized home design project has been saved to your dashboard.', 'success');
      if (selectedDesignId) {
        navigate(`/designs/${selectedDesignId}`);
      } else {
        navigate('/dashboard?tab=projects');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `design_projects/${projectId}`);
    } finally {
      setSavingProject(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-10">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        {/* Header */}
        <div className="border-b border-[#C99A42]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">
              Bespoke Home Configurator
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] mt-1">
              Design Your Home
            </h1>
          </div>
          <p className="text-xs text-[#BDB8AA] max-w-md">
            Step {step} of 9 · Click any completed step below to revise your configuration at any time.
          </p>
        </div>

        {/* Stepper Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const completed = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => goToStep(num)}
                className={`px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-2 border transition-colors ${
                  active
                    ? 'btn-gold-gradient border-transparent'
                    : completed
                      ? 'bg-[#10251A] border-[#C99A42]/45 text-[#E8C77E]'
                      : 'bg-[#050705] border-[#C99A42]/20 text-[#BDB8AA]'
                }`}
              >
                <span className="font-mono-tabular">0{num}.</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* STEP CONTENT */}
        <div className="rounded-lg border border-[#C99A42]/30 bg-[#0A1710] p-6 sm:p-10">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 1: Select Your Property Type
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PROPERTY_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setPropertyType(type)}
                    className={`p-5 rounded-lg border text-left transition-all ${
                      propertyType === type
                        ? 'border-[#E8C77E] bg-[#10251A]'
                        : 'border-[#C99A42]/25 bg-[#07130D] hover:border-[#C99A42]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-display text-2xl text-[#F3EBDD]">{type}</span>
                      {propertyType === type && <Check className="w-5 h-5 text-[#E8C77E]" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 2: Select Home Configuration
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {BHK_CONFIGS.map((cfg) => (
                  <button
                    key={cfg}
                    type="button"
                    onClick={() => setBhkConfig(cfg)}
                    className={`p-5 rounded-lg border text-left transition-all ${
                      bhkConfig === cfg
                        ? 'border-[#E8C77E] bg-[#10251A]'
                        : 'border-[#C99A42]/25 bg-[#07130D] hover:border-[#C99A42]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-display text-2xl text-[#F3EBDD]">{cfg}</span>
                      {bhkConfig === cfg && <Check className="w-5 h-5 text-[#E8C77E]" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                  Step 3: Select What Needs to Be Designed
                </h2>
                <p className="text-xs text-[#BDB8AA] mt-1">
                  Choose full home or individual spaces, then customize your exact room checklist below.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SCOPE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setScope(opt)}
                    className={`p-4 rounded border text-left text-xs font-medium ${
                      scope === opt
                        ? 'border-[#E8C77E] bg-[#10251A] text-[#E8C77E]'
                        : 'border-[#C99A42]/25 bg-[#07130D] text-[#F3EBDD]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-[#C99A42]/20">
                <p className="text-xs uppercase tracking-widest text-[#C99A42] mb-3">
                  Select or Deselect Individual Rooms ({rooms.length} selected)
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {ALL_ROOM_TYPES.map((rt) => {
                    const active = rooms.some((r) => r.roomType === rt.key);
                    return (
                      <button
                        key={rt.key}
                        type="button"
                        onClick={() => toggleRoomTypeInList(rt.key)}
                        className={`px-4 py-2 rounded border text-xs inline-flex items-center gap-2 ${
                          active
                            ? 'border-[#E8C77E] bg-[#10251A] text-[#E8C77E]'
                            : 'border-[#C99A42]/25 bg-[#07130D] text-[#BDB8AA]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{rt.key}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                    Step 4: Enter Room Information &amp; Dimensions
                  </h2>
                  <p className="text-xs text-[#BDB8AA] mt-1">
                    Provide measurements in feet so we recommend layouts scaled to your home.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide((prev) => !prev)}
                  className="px-4 py-2 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] inline-flex items-center gap-2 self-start"
                >
                  <Ruler className="w-4 h-4" />
                  <span>{showGuide ? 'Hide' : 'Show'} Measurement Guide</span>
                </button>
              </div>

              {showGuide && (
                <div className="p-4 rounded border border-[#C99A42]/30 bg-[#050705] text-xs text-[#BDB8AA] space-y-1.5">
                  <p className="text-[#E8C77E] font-medium">Quick Indian Home Measurement Guide:</p>
                  <p>1. Measure wall-to-wall floor length and width in feet using a standard tape or laser meter.</p>
                  <p>2. Area (sq.ft) auto-calculates as Length × Width, or you may override it directly for L-shaped rooms.</p>
                  <p>3. Standard Indian apartment ceiling height is 9.5 ft to 10.5 ft.</p>
                </div>
              )}

              <div className="space-y-5">
                {rooms.map((room, index) => (
                  <div
                    key={room.id}
                    className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#07130D] space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#C99A42]/15 pb-3">
                      <span className="font-serif-display text-2xl text-[#E8C77E]">
                        {index + 1}. {room.roomName}
                      </span>
                      <span className="text-xs text-[#BDB8AA]">Type: {room.roomType}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[#BDB8AA] mb-1">Room Name</label>
                        <input
                          type="text"
                          value={room.roomName}
                          onChange={(e) => updateRoomField(room.id, 'roomName', e.target.value)}
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2.5 py-2 text-[#F3EBDD]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Length (ft)</label>
                        <input
                          type="number"
                          min={3}
                          max={100}
                          value={room.lengthFt}
                          onChange={(e) => updateRoomField(room.id, 'lengthFt', Number(e.target.value))}
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2.5 py-2 font-mono-tabular text-[#F3EBDD]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Width (ft)</label>
                        <input
                          type="number"
                          min={3}
                          max={100}
                          value={room.widthFt}
                          onChange={(e) => updateRoomField(room.id, 'widthFt', Number(e.target.value))}
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2.5 py-2 font-mono-tabular text-[#F3EBDD]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Height (ft opt.)</label>
                        <input
                          type="number"
                          min={7}
                          max={25}
                          value={room.heightFt || 10}
                          onChange={(e) => updateRoomField(room.id, 'heightFt', Number(e.target.value))}
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2.5 py-2 font-mono-tabular text-[#F3EBDD]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Area (sq.ft)</label>
                        <input
                          type="number"
                          min={15}
                          max={5000}
                          value={room.areaSqFt}
                          onChange={(e) => updateRoomField(room.id, 'areaSqFt', Number(e.target.value))}
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2.5 py-2 font-mono-tabular text-[#E8C77E]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[#BDB8AA] mb-1">Doors</label>
                          <input
                            type="number"
                            min={0}
                            max={10}
                            value={room.doors}
                            onChange={(e) => updateRoomField(room.id, 'doors', Number(e.target.value))}
                            className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2 py-2 font-mono-tabular text-[#F3EBDD]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#BDB8AA] mb-1">Windows</label>
                          <input
                            type="number"
                            min={0}
                            max={10}
                            value={room.windows}
                            onChange={(e) => updateRoomField(room.id, 'windows', Number(e.target.value))}
                            className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-2 py-2 font-mono-tabular text-[#F3EBDD]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Existing Furniture to Retain</label>
                        <input
                          type="text"
                          value={room.existingFurniture}
                          onChange={(e) => updateRoomField(room.id, 'existingFurniture', e.target.value)}
                          placeholder="e.g., Teak dining table, 65-inch TV"
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#BDB8AA] mb-1">Specific Requirements</label>
                        <input
                          type="text"
                          value={room.requirements}
                          onChange={(e) => updateRoomField(room.id, 'requirements', e.target.value)}
                          placeholder="e.g., King bed, sliding wardrobe, warm cove lights"
                          className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 5: Select Your Interior Style
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {INTERIOR_STYLES.map((st) => (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => setSelectedStyle(st.name)}
                    className={`rounded-lg border overflow-hidden text-left transition-all ${
                      selectedStyle === st.name
                        ? 'border-[#E8C77E] bg-[#10251A]'
                        : 'border-[#C99A42]/25 bg-[#07130D] hover:border-[#C99A42]/60'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <LuxuryVisualMedia imageUrl={st.imageUrl} alt={st.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-serif-display text-xl text-[#F3EBDD]">{st.name}</span>
                        {selectedStyle === st.name && <Check className="w-4 h-4 text-[#E8C77E]" />}
                      </div>
                      <p className="text-xs text-[#BDB8AA] leading-relaxed">{st.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 6: Select Your Colour Theme
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {COLOUR_PALETTES.map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    onClick={() => setSelectedPalette(pal.name)}
                    className={`p-5 rounded-lg border text-left space-y-3 transition-all ${
                      selectedPalette === pal.name
                        ? 'border-[#E8C77E] bg-[#10251A]'
                        : 'border-[#C99A42]/25 bg-[#07130D] hover:border-[#C99A42]/60'
                    }`}
                  >
                    <div className="flex gap-2">
                      {pal.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-8 h-8 rounded-full border border-[#C99A42]/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-serif-display text-xl text-[#F3EBDD]">{pal.name}</span>
                      {selectedPalette === pal.name && <Check className="w-4 h-4 text-[#E8C77E]" />}
                    </div>
                    <p className="text-xs text-[#BDB8AA]">{pal.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 7: Select Estimated Budget (INR)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {BUDGET_RANGES.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => setBudgetLabel(b.label)}
                    className={`p-5 rounded-lg border text-left transition-all ${
                      budgetLabel === b.label
                        ? 'border-[#E8C77E] bg-[#10251A]'
                        : 'border-[#C99A42]/25 bg-[#07130D] hover:border-[#C99A42]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-sm font-medium text-[#E8C77E]">
                        {b.label}
                      </span>
                      {budgetLabel === b.label && <Check className="w-4 h-4 text-[#E8C77E]" />}
                    </div>
                  </button>
                ))}
              </div>

              {budgetLabel === 'Custom Budget' && (
                <div className="max-w-sm">
                  <label className="block text-xs text-[#BDB8AA] mb-1">
                    Enter Custom Maximum Budget (₹)
                  </label>
                  <input
                    type="number"
                    min={25000}
                    step={25000}
                    value={customBudgetInr}
                    onChange={(e) => setCustomBudgetInr(Number(e.target.value))}
                    className="w-full bg-[#07130D] border border-[#C99A42]/40 rounded px-4 py-2.5 font-mono-tabular text-sm text-[#F3EBDD]"
                  />
                </div>
              )}

              <div className="p-4 rounded border border-[#C99A42]/25 bg-[#050705] flex items-start gap-3 text-xs text-[#BDB8AA]">
                <Info className="w-4 h-4 text-[#E8C77E] shrink-0 mt-0.5" />
                <p>
                  Estimated project budgets serve as planning guidance. Final project cost depends on actual site dimensions, selected stone/timber materials, bespoke product selections, and installation scope.
                </p>
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Step 8: Additional Preferences &amp; Inspiration Photos
              </h2>
              <div>
                <label className="block text-xs text-[#BDB8AA] mb-2">
                  Describe your vision in your own words
                </label>
                <textarea
                  rows={4}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Example: I want a luxury modern bedroom with wooden flooring, beige walls, a king-size bed, warm lighting and a spacious wardrobe."
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded p-4 text-sm text-[#F3EBDD] placeholder:text-[#BDB8AA]/45 focus:outline-none focus:border-[#E8C77E]"
                />
              </div>

              <div>
                <label className="block text-xs text-[#BDB8AA] mb-2">
                  Upload Current Room Photographs or Inspiration Images (Optional, up to 4)
                </label>
                <label className="flex flex-col items-center justify-center border border-dashed border-[#C99A42]/45 rounded-lg p-8 bg-[#07130D] cursor-pointer hover:border-[#E8C77E]">
                  <Upload className="w-6 h-6 text-[#C99A42] mb-2" />
                  <span className="text-xs text-[#F3EBDD]">Click to upload room or inspiration images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {uploadedRefs.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    {uploadedRefs.map((src, i) => (
                      <div key={i} className="aspect-[4/3] rounded overflow-hidden border border-[#C99A42]/30">
                        <img src={src} alt={`Reference ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#C99A42]/20 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#C99A42]">
                    Tailored to Your {bhkConfig} {propertyType}
                  </p>
                  <h2 className="font-serif-display text-3xl text-[#F3EBDD] mt-1">
                    Your Personalized Design Recommendations
                  </h2>
                  <p className="text-xs text-[#BDB8AA] mt-1">
                    Matched for {rooms.map((r) => r.roomType).join(', ')} · {selectedStyle} · {selectedPalette} · {budgetLabel}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <select
                    value={refineRoomFilter}
                    onChange={(e) => setRefineRoomFilter(e.target.value)}
                    className="bg-[#07130D] border border-[#C99A42]/35 rounded px-3 py-2 text-xs text-[#F3EBDD]"
                  >
                    <option value="All">All Selected Rooms</option>
                    {Array.from(new Set(rooms.map((r) => r.roomType))).map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={savingProject}
                    onClick={() => void handleSaveProject()}
                    className="btn-gold-gradient px-5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider"
                  >
                    {savingProject ? 'Saving Project...' : 'Save Configuration to Dashboard'}
                  </button>
                </div>
              </div>

              {(uploadedRefs.length > 0 || instructions.trim().length > 0) && (
                <div className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#050705] flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <p className="text-[#E8C77E] font-medium">Your Studio Brief &amp; References</p>
                    {instructions.trim() && (
                      <p className="text-[#BDB8AA] max-w-2xl">“{instructions.trim()}”</p>
                    )}
                    {uploadedRefs.length > 0 && (
                      <p className="text-[#BDB8AA]">{uploadedRefs.length} inspiration / room photo(s) attached.</p>
                    )}
                  </div>
                  {uploadedRefs.length > 0 && (
                    <div className="flex gap-2">
                      {uploadedRefs.map((src, i) => (
                        <div key={i} className="w-16 h-12 rounded overflow-hidden border border-[#C99A42]/30">
                          <img src={src} alt={`Reference ${i + 1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedDesigns.map(({ design, reasons }) => {
                  const saved = isInWishlist(design.id);
                  const compared = compareDesignIds.includes(design.id);
                  return (
                    <div
                      key={design.id}
                      className="rounded-lg border border-[#C99A42]/30 bg-[#07130D] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <Link to={`/designs/${design.id}`} className="aspect-[4/3] block overflow-hidden">
                          <LuxuryVisualMedia
                            imageUrl={design.imageUrl}
                            alt={design.title}
                            visualTheme={design.visualTheme}
                          />
                        </Link>
                        <div className="p-5 space-y-2.5">
                          <div className="text-xs text-[#BDB8AA]">
                            {design.roomCategory} · {design.style} · {design.recommendedDimensions}
                          </div>
                          <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{design.title}</h3>
                          <p className="text-xs text-[#E8C77E]">
                            {reasons.length > 0 ? reasons.slice(0, 3).join(' · ') : 'Curated Match'}
                          </p>
                          <p className="text-xs text-[#BDB8AA] line-clamp-2">
                            Materials: {design.materials.slice(0, 3).join(', ')}
                          </p>
                        </div>
                      </div>

                      <div className="p-5 pt-3 border-t border-[#C99A42]/15 flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-sm font-semibold text-[#E8C77E]">
                          {formatInr(design.estimatedBudgetInr)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompareDesign(design.id)}
                            className={`p-2 rounded border ${
                              compared ? 'border-[#C99A42] text-[#E8C77E]' : 'border-[#C99A42]/30 text-[#BDB8AA]'
                            }`}
                            title="Compare"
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
                            className={`p-2 rounded border ${
                              saved ? 'border-[#C99A42] text-[#E8C77E]' : 'border-[#C99A42]/30 text-[#BDB8AA]'
                            }`}
                            title="Save to Wishlist"
                          >
                            <Bookmark className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/designs/${design.id}`)}
                            className="px-3.5 py-2 rounded border border-[#C99A42]/50 text-xs font-medium text-[#E8C77E] hover:bg-[#10251A]"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wizard Footer Controls */}
          <div className="mt-10 pt-6 border-t border-[#C99A42]/20 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-5 py-2.5 rounded border border-[#C99A42]/35 text-xs font-medium text-[#F3EBDD] inline-flex items-center gap-2 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>

            {step < 9 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>{step === 8 ? 'Reveal Matched Designs' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to="/packages"
                className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase tracking-wider"
              >
                Select Design Package →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
