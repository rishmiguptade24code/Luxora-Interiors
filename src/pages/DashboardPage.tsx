import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Calendar,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  BHK_CONFIGS,
  BUDGET_RANGES,
  COLOUR_PALETTES,
  INTERIOR_STYLES,
  PROPERTY_TYPES,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatDateReadable,
  formatInr,
  isValidIndianMobile,
  isValidIndianPinCode,
} from '../lib/format';
import { makeCartItemId } from '../lib/pricing';
import type {
  AiDesignConcept,
  Consultation,
  DesignProject,
  HomeProfile,
  Order,
  UserAddress,
} from '../types/luxora';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';

type DashboardTab =
  | 'overview'
  | 'home'
  | 'projects'
  | 'orders'
  | 'packages'
  | 'wishlist'
  | 'ai'
  | 'consultations'
  | 'addresses'
  | 'settings';

const TAB_ITEMS: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview & Profile', icon: LayoutGrid },
  { id: 'home', label: 'My Home Details', icon: Home },
  { id: 'projects', label: 'Design Projects', icon: Compass },
  { id: 'packages', label: 'Purchased Packages', icon: Package },
  { id: 'orders', label: 'Orders & Tracking', icon: ShoppingBag },
  { id: 'wishlist', label: 'Wishlist & Saved', icon: Heart },
  { id: 'ai', label: 'AI Designs', icon: Sparkles },
  { id: 'consultations', label: 'Consultations', icon: Calendar },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as DashboardTab) || 'overview';
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);

  const { user, profile, authReady, openAuthModal, updateUserProfile, sendPasswordReset, logout } = useAuth();
  const { wishlist, toggleWishlist, addToCart, addToast } = useCart();

  const [loadingData, setLoadingData] = useState(false);
  const [homeProfiles, setHomeProfiles] = useState<HomeProfile[]>([]);
  const [projects, setProjects] = useState<DesignProject[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [aiDesigns, setAiDesigns] = useState<AiDesignConcept[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);

  // Profile edit state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Add Home Profile form
  const [showHomeForm, setShowHomeForm] = useState(false);
  const [homeName, setHomeName] = useState('Primary Residence');
  const [homeProperty, setHomeProperty] = useState<string>('Apartment');
  const [homeBhk, setHomeBhk] = useState<string>('3 BHK');
  const [homeStyle, setHomeStyle] = useState<string>(INTERIOR_STYLES[0].name);
  const [homePalette, setHomePalette] = useState<string>(COLOUR_PALETTES[0].name);
  const [homeBudget, setHomeBudget] = useState<string>(BUDGET_RANGES[3].label);
  const [homeArea, setHomeArea] = useState('1450');

  // Add Address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Maharashtra');
  const [addrPin, setAddrPin] = useState('');

  // Submit Review form
  const [reviewComment, setReviewComment] = useState('');
  const [reviewCity, setReviewCity] = useState('Mumbai');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get('tab') as DashboardTab | null;
    if (paramTab && TAB_ITEMS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setMobile(profile.mobile || '');
      if (!addrName) setAddrName(profile.fullName || '');
      if (!addrPhone && profile.mobile) setAddrPhone(profile.mobile);
    }
  }, [profile, addrName, addrPhone]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [hpSnap, projSnap, ordSnap, aiSnap, conSnap, addrSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', user.uid, 'home_profiles'), limit(20))),
        getDocs(query(collection(db, 'design_projects'), where('userId', '==', user.uid), limit(30))),
        getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'users', user.uid, 'ai_designs'), limit(30))),
        getDocs(query(collection(db, 'consultations'), where('userId', '==', user.uid), limit(30))),
        getDocs(query(collection(db, 'users', user.uid, 'addresses'), limit(20))),
      ]);

      const hpList: HomeProfile[] = [];
      hpSnap.forEach((d) => hpList.push({ ...(d.data() as HomeProfile), id: d.id }));
      setHomeProfiles(hpList);

      const projList: DesignProject[] = [];
      projSnap.forEach((d) => projList.push({ ...(d.data() as DesignProject), id: d.id }));
      setProjects(projList);

      const ordList: Order[] = [];
      ordSnap.forEach((d) => ordList.push({ ...(d.data() as Order), id: d.id }));
      setOrders(ordList);

      const aiList: AiDesignConcept[] = [];
      aiSnap.forEach((d) => aiList.push({ ...(d.data() as AiDesignConcept), id: d.id }));
      setAiDesigns(aiList);

      const conList: Consultation[] = [];
      conSnap.forEach((d) => conList.push({ ...(d.data() as Consultation), id: d.id }));
      setConsultations(conList);

      const addrList: UserAddress[] = [];
      addrSnap.forEach((d) => addrList.push({ ...(d.data() as UserAddress), id: d.id }));
      setAddresses(addrList);
    } catch (err) {
      console.error('Dashboard load warning:', err);
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadDashboardData();
    }
  }, [authReady, user, loadDashboardData]);

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex items-center justify-center">
        <p className="text-sm text-[#BDB8AA]">Loading your LUXORA residence dossier...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <UserIcon className="w-12 h-12 text-[#C99A42]" />
        <h1 className="font-serif-display text-4xl">Client Dashboard</h1>
        <p className="text-sm text-[#BDB8AA] max-w-md">
          Sign in to manage your saved home dimensions, custom interior projects, AI room concepts, package deliverables, and order tracking.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="btn-gold-gradient px-7 py-3 rounded text-xs font-semibold uppercase tracking-wider"
        >
          Sign In to LUXORA
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.trim() && !isValidIndianMobile(mobile)) {
      addToast('Please enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfile({ fullName: fullName.trim() || 'Client', mobile: mobile.trim() });
      addToast('Profile details updated.', 'success');
    } catch {
      addToast('Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddHomeProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `home_${user.uid}_${Date.now()}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'home_profiles', id), {
        userId: user.uid,
        name: homeName.trim() || 'My Residence',
        propertyType: homeProperty,
        bhkConfig: homeBhk,
        preferredStyle: homeStyle,
        colourPalette: homePalette,
        budgetRange: homeBudget,
        roomsCount: Math.max(1, parseInt(homeBhk, 10) || 2),
        totalAreaSqFt: Math.max(100, Number(homeArea) || 1200),
        notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowHomeForm(false);
      addToast('Home profile saved.', 'success');
      await loadDashboardData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/home_profiles/${id}`);
    }
  };

  const handleDeleteHomeProfile = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'home_profiles', id));
      setHomeProfiles((prev) => prev.filter((h) => h.id !== id));
      addToast('Home profile removed.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/home_profiles/${id}`);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIndianMobile(addrPhone)) {
      addToast('Enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    if (!isValidIndianPinCode(addrPin)) {
      addToast('Enter a valid 6-digit Indian PIN code (e.g. 400001).', 'error');
      return;
    }
    const id = `addr_${user.uid}_${Date.now()}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'addresses', id), {
        userId: user.uid,
        label: addrLabel.trim() || 'Home',
        recipientName: addrName.trim(),
        phone: addrPhone.trim(),
        line1: addrLine.trim(),
        city: addrCity.trim(),
        state: addrState.trim(),
        pinCode: addrPin.trim(),
        isDefault: addresses.length === 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowAddrForm(false);
      setAddrLine('');
      setAddrCity('');
      setAddrPin('');
      addToast('Delivery address saved.', 'success');
      await loadDashboardData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/addresses/${id}`);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'addresses', id));
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      addToast('Address deleted.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/addresses/${id}`);
    }
  };

  const handleCancelOrder = async (ord: Order) => {
    if (['shipped', 'out_for_delivery', 'delivered', 'cancelled'].includes(ord.orderStatus)) {
      return;
    }
    try {
      await updateDoc(doc(db, 'orders', ord.id), {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === ord.id ? { ...o, orderStatus: 'cancelled' } : o))
      );
      addToast(`Order ${ord.orderRef} cancelled.`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${ord.id}`);
    }
  };

  const handleSubmitProject = async (proj: DesignProject) => {
    if (proj.status !== 'draft') return;
    try {
      await updateDoc(doc(db, 'design_projects', proj.id), {
        status: 'submitted',
        updatedAt: serverTimestamp(),
      });
      setProjects((prev) =>
        prev.map((p) => (p.id === proj.id ? { ...p, status: 'submitted' } : p))
      );
      addToast(`Project "${proj.projectTitle}" submitted for studio review.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `design_projects/${proj.id}`);
    }
  };

  const handleDeleteAiDesign = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'ai_designs', id));
      setAiDesigns((prev) => prev.filter((a) => a.id !== id));
      addToast('AI design removed.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/ai_designs/${id}`);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) {
      addToast('Please write a brief review (at least 5 characters).', 'error');
      return;
    }
    setSubmittingReview(true);
    const id = `rev_${user.uid}_${Date.now()}`;
    try {
      await setDoc(doc(db, 'reviews', id), {
        userId: user.uid,
        authorName: profile?.fullName || user.displayName || 'LUXORA Client',
        city: reviewCity.trim() || 'India',
        targetType: 'service',
        targetId: 'luxora_studio',
        rating: reviewRating,
        comment: reviewComment.trim().slice(0, 950),
        approved: false,
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      addToast('Thank you! Your review has been submitted for studio moderation.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const packageOrders = orders.filter((o) => o.orderType === 'package' || o.orderType === 'mixed');

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-10">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        {/* Header */}
        <div className="border-b border-[#C99A42]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Client Sanctuary</p>
            <h1 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD]">
              Welcome, {profile?.fullName || user.displayName || 'Valued Client'}
            </h1>
            <p className="text-xs text-[#BDB8AA] mt-1">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/design-your-home"
              className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase"
            >
              + New Home Project
            </Link>
            <Link
              to="/ai-designer"
              className="px-4 py-2 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E] hover:bg-[#10251A]"
            >
              AI Room Studio
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-1.5">
            {TAB_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#10251A] text-[#E8C77E] border border-[#C99A42]/50'
                      : 'text-[#BDB8AA] hover:bg-[#0A1710] hover:text-[#F3EBDD] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-6">
            {loadingData && (
              <p className="text-xs text-[#BDB8AA]">Refreshing your LUXORA records...</p>
            )}

            {/* OVERVIEW & PROFILE */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Design Projects', val: projects.length, tab: 'projects' as DashboardTab },
                    { label: 'Orders & Packages', val: orders.length, tab: 'orders' as DashboardTab },
                    { label: 'Saved Wishlist', val: wishlist.length, tab: 'wishlist' as DashboardTab },
                    { label: 'Consultations', val: consultations.length, tab: 'consultations' as DashboardTab },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => selectTab(stat.tab)}
                      className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] text-left hover:border-[#E8C77E]"
                    >
                      <p className="font-serif-display text-3xl text-[#E8C77E] font-mono-tabular">
                        {stat.val}
                      </p>
                      <p className="text-xs text-[#BDB8AA] mt-1">{stat.label}</p>
                    </button>
                  ))}
                </div>

                {/* Profile Form */}
                <form
                  onSubmit={handleSaveProfile}
                  className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4"
                >
                  <h2 className="font-serif-display text-2xl text-[#E8C77E]">Personal Details</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Mobile Number (+91)</label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98200 12345"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase"
                  >
                    {savingProfile ? 'Saving...' : 'Update Profile'}
                  </button>
                </form>

                {/* Leave a Verified Review */}
                <form
                  onSubmit={handleSubmitReview}
                  className="p-6 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] space-y-4"
                >
                  <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Share Your LUXORA Experience</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">City</label>
                      <input
                        type="text"
                        value={reviewCity}
                        onChange={(e) => setReviewCity(e.target.value)}
                        placeholder="Mumbai"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Rating</label>
                      <div className="flex items-center gap-2 pt-1">
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setReviewRating(r)}
                            className="p-1"
                            aria-label={`Rate ${r} stars`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                r <= reviewRating ? 'text-[#E8C77E] fill-[#E8C77E]' : 'text-[#BDB8AA]/40'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe how LUXORA elevated your home..."
                    className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase text-[#E8C77E] hover:bg-[#10251A]"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}

            {/* HOME DETAILS */}
            {activeTab === 'home' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">My Home Details</h2>
                  <button
                    type="button"
                    onClick={() => setShowHomeForm((prev) => !prev)}
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Residence</span>
                  </button>
                </div>

                {showHomeForm && (
                  <form
                    onSubmit={handleAddHomeProfile}
                    className="p-5 rounded-lg border border-[#C99A42]/35 bg-[#0A1710] grid sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Home Label</label>
                      <input
                        type="text"
                        required
                        value={homeName}
                        onChange={(e) => setHomeName(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Property Type</label>
                      <select
                        value={homeProperty}
                        onChange={(e) => setHomeProperty(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      >
                        {PROPERTY_TYPES.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Configuration</label>
                      <select
                        value={homeBhk}
                        onChange={(e) => setHomeBhk(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      >
                        {BHK_CONFIGS.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Total Area (sq.ft)</label>
                      <input
                        type="number"
                        min={150}
                        value={homeArea}
                        onChange={(e) => setHomeArea(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Preferred Style</label>
                      <select
                        value={homeStyle}
                        onChange={(e) => setHomeStyle(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      >
                        {INTERIOR_STYLES.map((s) => (
                          <option key={s.name} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Colour Palette</label>
                      <select
                        value={homePalette}
                        onChange={(e) => setHomePalette(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      >
                        {COLOUR_PALETTES.map((c) => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowHomeForm(false)}
                        className="px-4 py-2 rounded border border-[#C99A42]/30 text-xs text-[#BDB8AA]"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase">
                        Save Home Profile
                      </button>
                    </div>
                  </form>
                )}

                {homeProfiles.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">No saved home profiles yet.</p>
                    <Link to="/design-your-home" className="text-xs text-[#E8C77E] hover:underline">
                      Or complete the 9-Step Home Customization Wizard →
                    </Link>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {homeProfiles.map((hp) => (
                      <div key={hp.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-serif-display text-2xl text-[#E8C77E]">{hp.name}</h3>
                            <p className="text-xs text-[#BDB8AA]">
                              {hp.propertyType} · {hp.bhkConfig} · {hp.totalAreaSqFt || 0} sq.ft
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteHomeProfile(hp.id)}
                            aria-label="Delete home profile"
                            className="text-[#BDB8AA]/60 hover:text-red-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#F3EBDD]/90">
                          Style: {hp.preferredStyle || 'Luxury Contemporary'} · Palette: {hp.colourPalette || 'Beige and Cream'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* DESIGN PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">My Design Projects</h2>
                  <Link
                    to="/design-your-home"
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase"
                  >
                    + Create Project
                  </Link>
                </div>

                {projects.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">You haven&apos;t saved any home customization projects yet.</p>
                    <Link to="/design-your-home" className="btn-gold-gradient inline-block px-5 py-2 rounded text-xs font-semibold uppercase">
                      Start Designing Your Home
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((p) => (
                      <div key={p.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{p.projectTitle}</h3>
                            <p className="text-xs text-[#BDB8AA]">
                              {p.propertyType} · {p.bhkConfig} · {p.style} · {p.budgetRange}
                            </p>
                          </div>
                          <span className="px-3 py-1 rounded border border-[#C99A42]/40 bg-[#050705] text-[11px] uppercase tracking-wider text-[#E8C77E]">
                            {p.status.replace('_', ' ')}
                          </span>
                        </div>
                        {p.rooms && p.rooms.length > 0 && (
                          <div className="grid sm:grid-cols-3 gap-2 pt-2 border-t border-[#C99A42]/15 text-xs">
                            {p.rooms.map((rm) => (
                              <div key={rm.id} className="p-2.5 rounded bg-[#050705] border border-[#C99A42]/15">
                                <p className="text-[#E8C77E] font-medium">{rm.roomName}</p>
                                <p className="text-[#BDB8AA] font-mono-tabular">
                                  {rm.lengthFt}ft × {rm.widthFt}ft ({rm.areaSqFt} sq.ft)
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                        {p.assignedDesigner && (
                          <p className="text-xs text-[#E8C77E]">
                            Assigned Studio Architect: <span className="text-[#F3EBDD]">{p.assignedDesigner}</span>
                          </p>
                        )}
                        {p.deliverablesNote && (
                          <p className="text-xs text-[#BDB8AA] bg-[#050705] p-3 rounded border border-[#C99A42]/15">
                            Studio Note: {p.deliverablesNote}
                          </p>
                        )}
                        {p.status === 'draft' && (
                          <button
                            type="button"
                            onClick={() => handleSubmitProject(p)}
                            className="btn-gold-gradient px-4 py-1.5 rounded text-xs font-semibold uppercase"
                          >
                            Submit for Architect Review
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PURCHASED DESIGN PACKAGES */}
            {activeTab === 'packages' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">Purchased Design Packages</h2>
                  <Link to="/packages" className="text-xs text-[#E8C77E] hover:underline">
                    Explore All Packages →
                  </Link>
                </div>
                {packageOrders.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">No design packages purchased yet.</p>
                    <Link to="/packages" className="btn-gold-gradient inline-block px-5 py-2 rounded text-xs font-semibold uppercase">
                      Browse Design Packages
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {packageOrders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-lg border border-[#C99A42]/30 bg-[#0A1710] space-y-3">
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-xs text-[#C99A42]">{ord.orderRef}</p>
                            <h3 className="font-serif-display text-2xl text-[#F3EBDD]">
                              {ord.items.filter((i) => i.itemType === 'package').map((i) => i.title).join(', ')}
                            </h3>
                          </div>
                          <div className="text-right">
                            <p className="font-mono-tabular text-base text-[#E8C77E]">{formatInr(ord.totalInr)}</p>
                            <p className="text-[11px] uppercase text-[#BDB8AA]">
                              Status: {ord.orderStatus.replace('_', ' ')} · Payment: {ord.paymentStatus}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-[#BDB8AA]">
                            Deliverables Timeline: Digital 2D layouts, 3D concept views &amp; shopping BOQ are coordinated directly with your studio team.
                          </p>
                          <Link
                            to={`/orders/${ord.id}`}
                            className="text-xs text-[#E8C77E] hover:underline shrink-0"
                          >
                            View Details →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ORDERS & TRACKING */}
            {activeTab === 'orders' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">My Orders &amp; Tracking</h2>
                {orders.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">No orders placed yet.</p>
                    <Link to="/shop" className="btn-gold-gradient inline-block px-5 py-2 rounded text-xs font-semibold uppercase">
                      Shop Curated Furniture
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C99A42]/15 pb-3">
                          <div>
                            <p className="font-mono-tabular text-xs text-[#E8C77E] font-semibold">
                              {ord.orderRef}
                            </p>
                            <p className="text-xs text-[#BDB8AA]">
                              Placed on {formatDateReadable(ord.createdAt)} · {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono-tabular text-lg text-[#F3EBDD]">{formatInr(ord.totalInr)}</p>
                            <span className="inline-block px-2.5 py-0.5 rounded bg-[#050705] border border-[#C99A42]/35 text-[11px] uppercase text-[#E8C77E]">
                              {ord.orderStatus.replace('_', ' ')}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {ord.items.map((item, idx) => (
                            <div key={`${item.id}_${idx}`} className="flex justify-between text-xs">
                              <span className="text-[#F3EBDD]">
                                {item.title} {item.variant ? `(${item.variant})` : ''} × {item.quantity} ({item.itemType})
                              </span>
                              <span className="font-mono-tabular text-[#BDB8AA]">
                                {formatInr(item.priceInr * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-4 text-[11px] text-[#BDB8AA] border-t border-[#C99A42]/10 pt-2">
                          <span>Subtotal: {formatInr(ord.subtotalInr)}</span>
                          {ord.discountInr > 0 && (
                            <span className="text-[#E8C77E]">
                              Discount {ord.couponCode ? `(${ord.couponCode})` : ''}: −{formatInr(ord.discountInr)}
                            </span>
                          )}
                          {typeof ord.taxInr === 'number' && <span>GST (18%): {formatInr(ord.taxInr)}</span>}
                          <span>Shipping: {ord.deliveryInr === 0 ? 'Complimentary' : formatInr(ord.deliveryInr)}</span>
                        </div>

                        {ord.shippingAddress && (
                          <p className="text-[11px] text-[#BDB8AA]">
                            Delivery Address: {ord.shippingAddress} {ord.pinCode ? `(PIN ${ord.pinCode})` : ''}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-[#C99A42]/15">
                          <Link
                            to={`/orders/${ord.id}`}
                            className="px-3.5 py-1.5 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                          >
                            View Details &amp; Tracking
                          </Link>
                          {!['shipped', 'out_for_delivery', 'delivered', 'cancelled'].includes(ord.orderStatus) && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(ord)}
                              className="text-xs text-red-400 hover:underline"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* WISHLIST */}
            {activeTab === 'wishlist' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Wishlist &amp; Saved Designs</h2>
                {wishlist.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">Your saved items tray is empty.</p>
                    <Link to="/designs" className="btn-gold-gradient inline-block px-5 py-2 rounded text-xs font-semibold uppercase">
                      Explore Room Designs
                    </Link>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {wishlist.map((w) => (
                      <div key={w.id} className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-hidden flex flex-col">
                        <div className="aspect-[4/3] overflow-hidden">
                          <LuxuryVisualMedia
                            imageUrl={w.imageUrl || ''}
                            alt={w.title}
                            subtitle={w.itemType}
                            visualTheme={w.imageUrl ? 'photo' : 'decor'}
                          />
                        </div>
                        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-[#C99A42]">{w.itemType}</p>
                            <h3 className="font-serif-display text-xl text-[#F3EBDD] line-clamp-1">{w.title}</h3>
                            {w.priceInr ? (
                              <p className="font-mono-tabular text-sm text-[#E8C77E] mt-1">
                                {formatInr(w.priceInr)}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-[#C99A42]/15">
                            <Link
                              to={
                                w.itemType === 'design'
                                  ? `/designs/${w.itemId}`
                                  : w.itemType === 'package'
                                  ? '/packages'
                                  : `/shop/${w.itemId}`
                              }
                              className="text-xs text-[#E8C77E] hover:underline"
                            >
                              View Details
                            </Link>
                            <div className="flex items-center gap-2">
                              {w.itemType === 'product' && w.priceInr ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart({
                                      id: makeCartItemId(w.itemId, w.subtitle),
                                      productId: w.itemId,
                                      variant: w.subtitle,
                                      itemType: 'product',
                                      title: w.title,
                                      subtitle: w.subtitle || 'LUXORA Piece',
                                      priceInr: w.priceInr || 0,
                                      imageUrl: w.imageUrl || '',
                                    })
                                  }
                                  className="px-2.5 py-1 rounded btn-gold-gradient text-[11px] font-semibold"
                                >
                                  Add to Bag
                                </button>
                              ) : null}
                              <button
                                type="button"
                                onClick={() =>
                                  toggleWishlist({
                                    id: w.id,
                                    itemId: w.itemId,
                                    itemType: w.itemType,
                                    title: w.title,
                                  })
                                }
                                className="text-xs text-[#BDB8AA] hover:text-red-400"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AI DESIGNS */}
            {activeTab === 'ai' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">Saved AI Room Designs</h2>
                  <Link to="/ai-designer" className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase">
                    + Generate New AI Room
                  </Link>
                </div>
                {aiDesigns.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">No saved AI concepts yet.</p>
                    <Link to="/ai-designer" className="text-xs text-[#E8C77E] hover:underline">
                      Launch the AI Room Designer →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {aiDesigns.map((ai) => (
                      <div key={ai.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif-display text-2xl text-[#E8C77E]">{ai.title}</h3>
                            <p className="text-xs text-[#BDB8AA]">
                              {ai.roomCategory} · {ai.style} · {ai.colourPalette} · Est. {formatInr(ai.estimatedCostInr)}
                            </p>
                          </div>
                          {ai.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAiDesign(ai.id!)}
                              className="text-[#BDB8AA]/60 hover:text-red-400 p-1"
                              aria-label="Delete AI design"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-[#F3EBDD]/90 leading-relaxed">{ai.conceptSummary}</p>
                        {ai.materials && ai.materials.length > 0 && (
                          <p className="text-xs text-[#BDB8AA]">
                            <strong className="text-[#E8C77E]">Materials:</strong> {ai.materials.join(' · ')}
                          </p>
                        )}
                        {ai.lightingSuggestions && (
                          <p className="text-xs text-[#BDB8AA]">
                            <strong className="text-[#E8C77E]">Lighting:</strong> {ai.lightingSuggestions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CONSULTATIONS */}
            {activeTab === 'consultations' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">Consultation Bookings</h2>
                  <Link to="/services" className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase">
                    + Book Consultation
                  </Link>
                </div>
                {consultations.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] text-center space-y-3">
                    <p className="text-sm text-[#BDB8AA]">No studio consultations scheduled yet.</p>
                    <Link to="/services" className="text-xs text-[#E8C77E] hover:underline">
                      Schedule with a Senior Architect →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {consultations.map((con) => (
                      <div key={con.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-xs text-[#C99A42]">{con.bookingRef}</p>
                            <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{con.serviceType}</h3>
                          </div>
                          <span className="px-3 py-1 h-fit rounded border border-[#C99A42]/40 bg-[#050705] text-[11px] uppercase text-[#E8C77E]">
                            {con.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#BDB8AA]">
                          Preferred Date: {con.preferredDate} · Style: {con.interiorStyle || 'Bespoke'} · Budget: {con.budget || 'Flexible'}
                        </p>
                        {con.scheduledSlot && (
                          <p className="text-xs text-[#E8C77E]">
                            Confirmed Studio Slot: {con.scheduledSlot}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">Saved Indian Addresses</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((p) => !p)}
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Address</span>
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="p-5 rounded-lg border border-[#C99A42]/35 bg-[#0A1710] grid sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Address Label</label>
                      <input
                        type="text"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Home / Studio"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">Recipient Name</label>
                      <input
                        type="text"
                        required
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">10-Digit Mobile</label>
                      <input
                        type="tel"
                        required
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="9820012345"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">6-Digit PIN Code</label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={addrPin}
                        onChange={(e) => setAddrPin(e.target.value)}
                        placeholder="400001"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#BDB8AA] mb-1">Street / Apartment / Landmark</label>
                      <input
                        type="text"
                        required
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder="Flat 1402, Emerald Residences, Worli Sea Face"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="Mumbai"
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#BDB8AA] mb-1">State</label>
                      <input
                        type="text"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-sm text-[#F3EBDD]"
                      />
                    </div>
                    <div className="sm:col-span-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddrForm(false)}
                        className="px-4 py-2 rounded border border-[#C99A42]/30 text-xs text-[#BDB8AA]"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase">
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No saved addresses yet.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div key={addr.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
                        <div className="flex justify-between items-start">
                          <span className="text-xs uppercase tracking-widest text-[#E8C77E] font-semibold">
                            {addr.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-[#BDB8AA]/60 hover:text-red-400"
                            aria-label="Delete address"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-[#F3EBDD] font-medium">{addr.recipientName}</p>
                        <p className="text-xs text-[#BDB8AA]">
                          {addr.line1}, {addr.city}, {addr.state} – <span className="font-mono-tabular text-[#E8C77E]">{addr.pinCode}</span>
                        </p>
                        <p className="text-xs font-mono-tabular text-[#BDB8AA]">{addr.phone}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ACCOUNT SETTINGS */}
            {activeTab === 'settings' && (
              <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-5">
                <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Account Security &amp; Session</h2>
                <p className="text-xs text-[#BDB8AA]">
                  Signed in as <span className="text-[#E8C77E]">{user.email}</span>.
                </p>
                <div className="flex flex-wrap gap-3">
                  {user.email && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await sendPasswordReset(user.email!);
                          addToast(`Password reset link sent to ${user.email}.`, 'success');
                        } catch {
                          addToast('Password reset applies to Email/Password accounts.', 'info');
                        }
                      }}
                      className="px-4 py-2.5 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                    >
                      Send Password Reset Email
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="px-4 py-2.5 rounded border border-red-500/40 text-xs text-red-300 hover:bg-red-950/30 inline-flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
