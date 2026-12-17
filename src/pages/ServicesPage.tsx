import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  BHK_CONFIGS,
  BUDGET_RANGES,
  INTERIOR_STYLES,
  PROPERTY_TYPES,
  SERVICES_LIST,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { generateReferenceCode, isValidIndianMobile } from '../lib/format';

export function ServicesPage() {
  const [searchParams] = useSearchParams();
  const { user, profile, openAuthModal } = useAuth();
  const { addToast } = useCart();

  const [serviceType, setServiceType] = useState(
    searchParams.get('service') || SERVICES_LIST[0].title
  );
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [phone, setPhone] = useState(profile?.mobile || '');
  const [propertyType, setPropertyType] = useState<string>('Apartment');
  const [bhkConfig, setBhkConfig] = useState<string>('2 BHK');
  const [roomType, setRoomType] = useState(searchParams.get('room') || 'Living Room & Master Suite');
  const [roomDimensions, setRoomDimensions] = useState('14 ft × 16 ft');
  const [budget, setBudget] = useState<string>(BUDGET_RANGES[3].label);
  const [interiorStyle, setInteriorStyle] = useState(searchParams.get('style') || 'Luxury Contemporary');
  const [preferredDate, setPreferredDate] = useState('');
  const [instructions, setInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addToast('Please sign in to book and track your consultation.', 'info');
      openAuthModal('login');
      return;
    }
    if (!isValidIndianMobile(phone)) {
      addToast('Please enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    setSubmitting(true);
    const id = `con_${user.uid}_${Date.now()}`;
    const bookingRef = generateReferenceCode('LUX-CON');

    try {
      await setDoc(doc(db, 'consultations', id), {
        userId: user.uid,
        bookingRef,
        serviceType,
        fullName: fullName.trim() || user.displayName || 'Client',
        email: email.trim() || user.email || '',
        phone: phone.trim(),
        propertyType,
        bhkConfig,
        roomType,
        roomDimensions,
        budget,
        interiorStyle,
        preferredDate,
        instructions: instructions.slice(0, 1400),
        status: 'pending',
        scheduledSlot: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setBookedRef(bookingRef);
      addToast(`Consultation booked (${bookingRef}).`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `consultations/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="border-b border-[#C99A42]/20 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">
              Design Studio Services
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
              Services &amp; Architect Consultations
            </h1>
            <p className="text-sm text-[#BDB8AA]">
              Schedule a 1-on-1 studio or virtual design session with a senior LUXORA interior architect.
            </p>
          </div>
          <Link
            to="/packages"
            className="px-5 py-2.5 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A]"
          >
            View Design Packages
          </Link>
        </div>

        {/* Service Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES_LIST.map((srv) => (
            <button
              key={srv.title}
              type="button"
              onClick={() => setServiceType(srv.title)}
              className={`p-5 rounded-lg border text-left transition-colors flex flex-col justify-between space-y-3 ${
                serviceType === srv.title
                  ? 'border-[#E8C77E] bg-[#10251A]'
                  : 'border-[#C99A42]/25 bg-[#0A1710] hover:border-[#C99A42]/60'
              }`}
            >
              <div>
                <h2 className="font-serif-display text-2xl text-[#F3EBDD]">{srv.title}</h2>
                <p className="text-xs text-[#BDB8AA] mt-2 leading-relaxed">{srv.summary}</p>
              </div>
              <p className="text-[11px] text-[#E8C77E]">{srv.timeline}</p>
            </button>
          ))}
        </div>

        {/* Consultation Booking Form */}
        <div className="rounded-lg border border-[#C99A42]/35 bg-[#0A1710] p-6 sm:p-10">
          {bookedRef ? (
            <div className="py-10 text-center space-y-4 max-w-lg mx-auto">
              <CheckCircle2 className="w-12 h-12 text-[#E8C77E] mx-auto" />
              <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                Consultation Request Confirmed
              </h2>
              <p className="text-sm text-[#BDB8AA]">
                Your booking reference is{' '}
                <span className="font-mono-tabular text-[#E8C77E] font-semibold">{bookedRef}</span>.
                Our studio coordinator will review and confirm your slot shortly.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  to="/dashboard?tab=consultations"
                  className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase"
                >
                  Track in Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => setBookedRef(null)}
                  className="px-5 py-2.5 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E]"
                >
                  Book Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-6">
              <div className="flex items-center gap-2.5 border-b border-[#C99A42]/20 pb-4">
                <Calendar className="w-5 h-5 text-[#C99A42]" />
                <h2 className="font-serif-display text-3xl text-[#F3EBDD]">
                  Book Your Consultation — {serviceType}
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Nair"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Mobile Number (India)</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Property Type</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  >
                    {PROPERTY_TYPES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">BHK Configuration</label>
                  <select
                    value={bhkConfig}
                    onChange={(e) => setBhkConfig(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  >
                    {BHK_CONFIGS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Room Focus</label>
                  <input
                    type="text"
                    required
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Approximate Dimensions</label>
                  <input
                    type="text"
                    value={roomDimensions}
                    onChange={(e) => setRoomDimensions(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Budget Range (INR)</label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b.label} value={b.label}>{b.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Preferred Style</label>
                  <select
                    value={interiorStyle}
                    onChange={(e) => setInteriorStyle(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  >
                    {INTERIOR_STYLES.map((s) => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-[#BDB8AA] mb-1">Additional Instructions</label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Share floor plan notes, possession timeline, or Vastu preferences..."
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded p-3 text-[#F3EBDD]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold-gradient px-8 py-3.5 rounded text-xs font-semibold uppercase tracking-wider"
              >
                {submitting ? 'Booking Consultation...' : 'Confirm Consultation Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
