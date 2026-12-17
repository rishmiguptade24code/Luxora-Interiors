import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
} from 'firebase/firestore';
import {
  Calendar,
  Check,
  Compass,
  Database,
  LayoutDashboard,
  Mail,
  Package,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Sofa,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import {
  COLOUR_PALETTES,
  IMG_BALCONY_COASTAL,
  IMG_BEIGE_BEDROOM,
  IMG_BEIGE_LIVING,
  IMG_BEIGE_SOFA,
  IMG_BLUSH_BEDROOM,
  IMG_BOTANICAL_DECOR,
  IMG_BRASS_CHANDELIER,
  IMG_CERAMIC_LAMP,
  IMG_CUSHIONS_THROW,
  IMG_EMERALD_KITCHEN,
  IMG_GREY_LIVING,
  IMG_HERO_LIVING,
  IMG_IVORY_BED,
  IMG_KIDS_PASTEL_BEDROOM,
  IMG_LUXURY_BATHROOM,
  IMG_MARBLE_DINING,
  IMG_MARBLE_TABLE,
  IMG_MATTE_BLACK_KITCHEN,
  IMG_MOODBOARD,
  IMG_NAVY_BEDROOM,
  IMG_PERSIAN_RUG,
  IMG_POOJA_MANDIR,
  IMG_ROYAL_BEDROOM,
  IMG_SCANDINAVIAN_WOOD,
  IMG_STUDY_DESK,
  IMG_TERRACOTTA_LIVING,
  IMG_TRADITIONAL_INDIAN,
  IMG_VELVET_SOFA,
  IMG_WALNUT_WARDROBE,
  IMG_WHITE_BATHROOM,
  IMG_WHITE_KITCHEN,
  IMG_WOVEN_CANE_CHAIR,
  INTERIOR_STYLES,
  ROOM_CATEGORIES,
} from '../data/catalogSeed';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatDateReadable, formatInr } from '../lib/format';
import type {
  Consultation,
  ContactMessage,
  DesignPackage,
  DesignProject,
  InteriorDesign,
  Order,
  Product,
  Review,
  UserProfile,
} from '../types/luxora';

type AdminTab =
  | 'overview'
  | 'products'
  | 'designs'
  | 'packages'
  | 'orders'
  | 'projects'
  | 'consultations'
  | 'customers'
  | 'reviews'
  | 'inquiries';

const PRODUCT_CATEGORIES = [
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Lighting',
  'Home Decor',
  'Bathroom',
  'Other Furniture',
];

const VISUAL_THEMES = [
  'photo',
  'sofa',
  'table',
  'bed',
  'wardrobe',
  'lighting',
  'kitchen',
  'decor',
  'rug',
  'bathroom',
  'office',
  'balcony',
  'dining',
];

const SAMPLE_IMAGES = [
  { label: 'Blush Pink Velvet Bedroom', url: IMG_BLUSH_BEDROOM },
  { label: 'Beige Minimalist Bedroom', url: IMG_BEIGE_BEDROOM },
  { label: 'Modern Grey & White Living Room', url: IMG_GREY_LIVING },
  { label: 'Matte Black & Walnut Modular Kitchen', url: IMG_MATTE_BLACK_KITCHEN },
  { label: 'Woven Cane & Teak Lounge Chair', url: IMG_WOVEN_CANE_CHAIR },
  { label: 'Pastel Woodland Kids Bedroom', url: IMG_KIDS_PASTEL_BEDROOM },
  { label: 'Beige & Cream Luxury Living', url: IMG_BEIGE_LIVING },
  { label: 'Beige Bouclé Curved Sofa', url: IMG_BEIGE_SOFA },
  { label: 'Ivory Upholstered Linen King Bed', url: IMG_IVORY_BED },
  { label: 'White Marble & Oak Kitchen', url: IMG_WHITE_KITCHEN },
  { label: 'Royal Navy Blue Bedroom', url: IMG_NAVY_BEDROOM },
  { label: 'Terracotta Organic Living', url: IMG_TERRACOTTA_LIVING },
  { label: 'Scandinavian Light-Wood Dining', url: IMG_SCANDINAVIAN_WOOD },
  { label: 'White Carrara Spa Bathroom', url: IMG_WHITE_BATHROOM },
  { label: 'Coastal Balcony Rattan Lounge', url: IMG_BALCONY_COASTAL },
  { label: 'Carved Teak & Marble Pooja Mandir', url: IMG_POOJA_MANDIR },
  { label: 'Emerald Velvet Living', url: IMG_HERO_LIVING },
  { label: 'Emerald Velvet Sofa', url: IMG_VELVET_SOFA },
  { label: 'Nero Marble Coffee Table', url: IMG_MARBLE_TABLE },
  { label: 'Fluted Walnut Console & Wardrobe', url: IMG_WALNUT_WARDROBE },
  { label: 'Emerald Marble Dining Set', url: IMG_MARBLE_DINING },
  { label: 'Jaipur Silk-Wool Rug & Armchair', url: IMG_PERSIAN_RUG },
  { label: 'Executive Study Desk & Chair', url: IMG_STUDY_DESK },
  { label: 'Ceramic Table Lamp', url: IMG_CERAMIC_LAMP },
  { label: 'Velvet Cushions & Throw', url: IMG_CUSHIONS_THROW },
  { label: 'Botanical Brass Vase & Decor', url: IMG_BOTANICAL_DECOR },
  { label: 'Traditional Indian Heritage Salon', url: IMG_TRADITIONAL_INDIAN },
  { label: 'Royal Bedroom Suite', url: IMG_ROYAL_BEDROOM },
  { label: 'Emerald Modular Kitchen', url: IMG_EMERALD_KITCHEN },
  { label: 'Luxury Stone Bathroom', url: IMG_LUXURY_BATHROOM },
  { label: 'Brass Ring Chandelier', url: IMG_BRASS_CHANDELIER },
  { label: 'Material Palette Showcase', url: IMG_MOODBOARD },
];

export function AdminPage() {
  const { user, authReady, isAdmin, openAuthModal } = useAuth();
  const {
    products,
    designs,
    packages,
    saveProductAdmin,
    deleteProductAdmin,
    saveDesignAdmin,
    deleteDesignAdmin,
    savePackageAdmin,
    syncSeedCatalogToFirestore,
  } = useCatalog();
  const { addToast } = useCart();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [syncingSeed, setSyncingSeed] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [projects, setProjects] = useState<DesignProject[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [inquiries, setInquiries] = useState<ContactMessage[]>([]);

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProdForm, setShowProdForm] = useState(false);

  // Design Form Modal State
  const [editingDesign, setEditingDesign] = useState<InteriorDesign | null>(null);
  const [showDesignForm, setShowDesignForm] = useState(false);

  // Package Edit State
  const [editingPkg, setEditingPkg] = useState<DesignPackage | null>(null);
  const [adminCategoryFilter, setAdminCategoryFilter] = useState<string>('All');
  const [backendVerified, setBackendVerified] = useState<boolean>(true);

  const loadAdminRecords = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [ordSnap, projSnap, conSnap, usrSnap, revSnap, msgSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(100))),
        getDocs(query(collection(db, 'design_projects'), limit(100))),
        getDocs(query(collection(db, 'consultations'), limit(100))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'reviews'), limit(100))),
        getDocs(query(collection(db, 'contact_messages'), limit(100))),
      ]);

      const oList: Order[] = [];
      ordSnap.forEach((d) => oList.push({ ...(d.data() as Order), id: d.id }));
      setOrders(oList);

      const pList: DesignProject[] = [];
      projSnap.forEach((d) => pList.push({ ...(d.data() as DesignProject), id: d.id }));
      setProjects(pList);

      const cList: Consultation[] = [];
      conSnap.forEach((d) => cList.push({ ...(d.data() as Consultation), id: d.id }));
      setConsultations(cList);

      const uList: UserProfile[] = [];
      usrSnap.forEach((d) => uList.push({ ...(d.data() as UserProfile), uid: d.id }));
      setCustomers(uList);

      const rList: Review[] = [];
      revSnap.forEach((d) => rList.push({ ...(d.data() as Review), id: d.id }));
      setAllReviews(rList);

      const mList: ContactMessage[] = [];
      msgSnap.forEach((d) => mList.push({ ...(d.data() as ContactMessage), id: d.id }));
      setInquiries(mList);
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin && user) {
      void loadAdminRecords();
      user
        .getIdToken()
        .then((token) =>
          fetch('/api/admin/verify', {
            headers: { Authorization: `Bearer ${token}` },
          })
        )
        .then((res) => setBackendVerified(res.ok))
        .catch(() => setBackendVerified(false));
    }
  }, [authReady, isAdmin, user, loadAdminRecords]);

  if (!authReady) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex items-center justify-center">
        <p className="text-sm text-[#BDB8AA]">Verifying studio permissions...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <ShieldAlert className="w-12 h-12 text-[#C99A42]" />
        <h1 className="font-serif-display text-4xl">LUXORA Admin Console</h1>
        <p className="text-sm text-[#BDB8AA] max-w-md">
          This portal is restricted to verified LUXORA INTERIORS studio administrators. Please sign in with an authorized administrator account.
        </p>
        {!user && (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase"
          >
            Sign In as Admin
          </button>
        )}
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalInr || 0), 0);
  const pendingConsults = consultations.filter((c) => c.status === 'pending').length;

  const handleSyncSeed = async () => {
    setSyncingSeed(true);
    try {
      const count = await syncSeedCatalogToFirestore();
      addToast(`Synced ${count} baseline catalog records to Firestore.`, 'success');
    } catch {
      addToast('Could not complete catalog sync.', 'error');
    } finally {
      setSyncingSeed(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    orderStatus: Order['orderStatus'],
    paymentStatus: Order['paymentStatus']
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus, paymentStatus } : o))
      );
      addToast('Order status updated.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateProject = async (
    projectId: string,
    status: DesignProject['status'],
    assignedDesigner: string,
    deliverablesNote: string
  ) => {
    try {
      await updateDoc(doc(db, 'design_projects', projectId), {
        status,
        assignedDesigner,
        deliverablesNote,
        updatedAt: serverTimestamp(),
      });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, status, assignedDesigner, deliverablesNote } : p
        )
      );
      addToast('Design project updated.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `design_projects/${projectId}`);
    }
  };

  const handleUpdateConsultation = async (
    id: string,
    status: Consultation['status'],
    scheduledSlot: string
  ) => {
    try {
      await updateDoc(doc(db, 'consultations', id), {
        status,
        scheduledSlot,
        updatedAt: serverTimestamp(),
      });
      setConsultations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, scheduledSlot } : c))
      );
      addToast('Consultation updated.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `consultations/${id}`);
    }
  };

  const handleToggleReview = async (rev: Review) => {
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        approved: !rev.approved,
      });
      setAllReviews((prev) =>
        prev.map((r) => (r.id === rev.id ? { ...r, approved: !rev.approved } : r))
      );
      addToast(!rev.approved ? 'Review approved for public display.' : 'Review hidden.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${rev.id}`);
    }
  };

  const handleDeleteReview = async (revId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', revId));
      setAllReviews((prev) => prev.filter((r) => r.id !== revId));
      addToast('Review deleted.', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${revId}`);
    }
  };

  const handleUpdateCustomerRole = async (targetUser: UserProfile, nextRole: 'customer' | 'admin') => {
    if (targetUser.email.toLowerCase() === 'rishmigupta89@gmail.com' && nextRole !== 'admin') {
      addToast('Primary studio owner account cannot be demoted.', 'error');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      if (nextRole === 'admin') {
        await setDoc(doc(db, 'admins', targetUser.uid), {
          email: targetUser.email,
          grantedBy: user.uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', targetUser.uid));
      }
      setCustomers((prev) =>
        prev.map((c) => (c.uid === targetUser.uid ? { ...c, role: nextRole } : c))
      );
      addToast(`Updated role for ${targetUser.fullName} to ${nextRole}.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.uid}`);
    }
  };

  const handleUpdateInquiry = async (
    msgId: string,
    status: ContactMessage['status'],
    adminReply: string
  ) => {
    try {
      await updateDoc(doc(db, 'contact_messages', msgId), {
        status,
        adminReply,
      });
      setInquiries((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status, adminReply } : m))
      );
      addToast('Inquiry updated.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contact_messages/${msgId}`);
    }
  };

  const openNewProduct = () => {
    setEditingProduct({
      id: `prod_${Date.now()}`,
      name: '',
      category: 'Living Room',
      subCategory: 'Sofas',
      roomType: 'Living Room',
      priceInr: 45000,
      originalPriceInr: 52000,
      discountPercent: 13,
      rating: 4.9,
      reviewCount: 12,
      stock: 10,
      material: 'Solid Sheesham & Velvet',
      colour: 'Emerald Green',
      brand: 'LUXORA Atelier',
      dimensions: '180 cm × 85 cm × 78 cm',
      description: '',
      imageUrl: IMG_VELVET_SOFA,
      visualTheme: 'photo',
      featured: false,
    });
    setShowProdForm(true);
  };

  const openNewDesign = () => {
    setEditingDesign({
      id: `des_${Date.now()}`,
      title: '',
      roomCategory: 'Living Room',
      subCategory: 'Modern Salon',
      style: 'Luxury Contemporary',
      colourPalette: 'Emerald Green and Gold',
      propertySuitability: '2 BHK, 3 BHK, Villa',
      minAreaSqFt: 180,
      maxAreaSqFt: 420,
      recommendedDimensions: '14 ft × 18 ft',
      estimatedBudgetInr: 320000,
      budgetTier: '₹3,00,000–₹5,00,000',
      description: '',
      imageUrl: IMG_HERO_LIVING,
      materials: ['Fluted Walnut', 'Emerald Velvet', 'Brushed Brass'],
      furnitureSummary: ['3-Seater Velvet Sofa', 'Marble Drum Table', 'Brass Chandelier'],
      lightingSuggestions: 'Warm 2700K architectural cove lighting with brass pendant cluster.',
      linkedProductIds: products.slice(0, 3).map((p) => p.id),
      popular: false,
    });
    setShowDesignForm(true);
  };

  const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: `Products (${products.length})`, icon: Sofa },
    { id: 'designs', label: `Designs (${designs.length})`, icon: Compass },
    { id: 'packages', label: `Packages (${packages.length})`, icon: Package },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
    { id: 'projects', label: `Projects (${projects.length})`, icon: Database },
    { id: 'consultations', label: `Consultations (${consultations.length})`, icon: Calendar },
    { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
    { id: 'reviews', label: `Reviews (${allReviews.length})`, icon: Star },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-10">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-8">
        <div className="border-b border-[#C99A42]/25 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Studio Administration</p>
            <h1 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD]">
              LUXORA Control Center
            </h1>
            <p className="text-xs text-[#BDB8AA] mt-1">
              Signed in as {user.email} · Real-time Firestore Catalog &amp; Operations
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSyncSeed}
              disabled={syncingSeed}
              className="px-4 py-2 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] hover:bg-[#10251A]"
            >
              {syncingSeed ? 'Syncing...' : 'Sync Baseline Catalog to Firestore'}
            </button>
            <button
              type="button"
              onClick={() => void loadAdminRecords()}
              className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase"
            >
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3 space-y-1.5">
            {NAV_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded text-left text-xs font-medium transition-colors ${
                    activeTab === t.id
                      ? 'bg-[#10251A] text-[#E8C77E] border border-[#C99A42]/50'
                      : 'text-[#BDB8AA] hover:bg-[#0A1710] hover:text-[#F3EBDD]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Admin Workspace */}
          <main className="lg:col-span-9 space-y-6">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Gross Revenue (INR)', val: formatInr(totalRevenue) },
                    { label: 'Total Orders', val: orders.length },
                    { label: 'Pending Consultations', val: pendingConsults },
                    { label: 'Registered Clients', val: customers.length },
                    { label: 'Store Products', val: products.length },
                    { label: 'Interior Designs', val: designs.length },
                  ].map((kpi) => (
                    <div key={kpi.label} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710]">
                      <p className="text-[11px] uppercase tracking-wider text-[#BDB8AA]">{kpi.label}</p>
                      <p className="font-serif-display text-3xl text-[#E8C77E] font-mono-tabular mt-1">
                        {kpi.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-6 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] space-y-3">
                  <h2 className="font-serif-display text-2xl text-[#E8C77E]">Recent Orders</h2>
                  {orders.length === 0 ? (
                    <p className="text-xs text-[#BDB8AA]">No orders recorded yet.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {orders.slice(0, 6).map((o) => (
                        <div key={o.id} className="flex justify-between py-2 border-b border-[#C99A42]/10">
                          <span className="text-[#F3EBDD]">
                            <strong className="font-mono-tabular text-[#E8C77E]">{o.orderRef}</strong> · {o.customerName}
                          </span>
                          <span className="font-mono-tabular text-[#BDB8AA]">
                            {formatInr(o.totalInr)} · {o.orderStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PRODUCTS MANAGEMENT */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-display text-3xl">Furniture, Lighting &amp; Category Catalog</h2>
                    {!backendVerified && (
                      <p className="text-xs text-amber-300 mt-1">
                        Backend admin session could not be verified. Sign out and sign back in to upload new image files.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={openNewProduct}
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                  </button>
                </div>

                {/* Category Management Filter Bar */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminCategoryFilter('All')}
                    className={`px-3 py-1.5 rounded text-xs border ${
                      adminCategoryFilter === 'All'
                        ? 'border-[#E8C77E] bg-[#10251A] text-[#E8C77E]'
                        : 'border-[#C99A42]/25 bg-[#050705] text-[#BDB8AA]'
                    }`}
                  >
                    All Categories ({products.length})
                  </button>
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const count = products.filter((p) => p.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setAdminCategoryFilter(cat)}
                        className={`px-3 py-1.5 rounded text-xs border ${
                          adminCategoryFilter === cat
                            ? 'border-[#E8C77E] bg-[#10251A] text-[#E8C77E]'
                            : 'border-[#C99A42]/25 bg-[#050705] text-[#BDB8AA]'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>

                {showProdForm && editingProduct && (
                  <ProductFormModal
                    product={editingProduct}
                    onUploadImage={async (file) => {
                      const token = await user.getIdToken();
                      const dataUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result || ''));
                        reader.onerror = () => reject(new Error('Failed to read image file.'));
                        reader.readAsDataURL(file);
                      });
                      const res = await fetch('/api/admin/upload-image', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ filename: file.name, dataUrl }),
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || 'Image upload failed');
                      addToast('Product image uploaded successfully.', 'success');
                      return data.imageUrl as string;
                    }}
                    onClose={() => setShowProdForm(false)}
                    onSave={async (prod) => {
                      await saveProductAdmin(prod);
                      addToast(`Saved "${prod.name}" to catalog.`, 'success');
                      setShowProdForm(false);
                    }}
                  />
                )}

                <div className="space-y-3">
                  {products
                    .filter((p) => adminCategoryFilter === 'All' || p.category === adminCategoryFilter)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded overflow-hidden border border-[#C99A42]/25 shrink-0">
                            <LuxuryVisualMedia
                              imageUrl={p.imageUrl}
                              alt={p.name}
                              visualTheme={p.visualTheme || 'photo'}
                            />
                          </div>
                          <div>
                            <p className="text-xs text-[#C99A42]">
                              {p.category} · {p.subCategory} · Stock: {p.stock}
                            </p>
                            <h3 className="font-serif-display text-xl text-[#F3EBDD]">{p.name}</h3>
                            <p className="text-xs font-mono-tabular text-[#E8C77E]">{formatInr(p.priceInr)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setShowProdForm(true);
                            }}
                            className="px-3 py-1.5 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteProductAdmin(p.id);
                              addToast(`Removed "${p.name}".`, 'info');
                            }}
                            className="p-1.5 text-[#BDB8AA]/70 hover:text-red-400"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* INTERIOR DESIGNS MANAGEMENT */}
            {activeTab === 'designs' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl">Interior Designs &amp; Linked Products</h2>
                  <button
                    type="button"
                    onClick={openNewDesign}
                    className="btn-gold-gradient px-4 py-2 rounded text-xs font-semibold uppercase inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Interior Design</span>
                  </button>
                </div>

                {showDesignForm && editingDesign && (
                  <DesignFormModal
                    design={editingDesign}
                    products={products}
                    onClose={() => setShowDesignForm(false)}
                    onSave={async (des) => {
                      await saveDesignAdmin(des);
                      addToast(`Saved "${des.title}".`, 'success');
                      setShowDesignForm(false);
                    }}
                  />
                )}

                <div className="space-y-3">
                  {designs.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-[#C99A42]">
                          {d.roomCategory} · {d.style} · {d.linkedProductIds.length} linked products
                        </p>
                        <h3 className="font-serif-display text-xl text-[#F3EBDD]">{d.title}</h3>
                        <p className="text-xs font-mono-tabular text-[#E8C77E]">
                          Est. {formatInr(d.estimatedBudgetInr)} · {d.recommendedDimensions}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDesign(d);
                            setShowDesignForm(true);
                          }}
                          className="px-3 py-1.5 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDesignAdmin(d.id);
                            addToast(`Deleted "${d.title}".`, 'info');
                          }}
                          className="p-1.5 text-[#BDB8AA]/70 hover:text-red-400"
                          aria-label="Delete design"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DESIGN PACKAGES MANAGEMENT */}
            {activeTab === 'packages' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Design Packages</h2>
                {editingPkg && (
                  <PackageFormModal
                    pkg={editingPkg}
                    onClose={() => setEditingPkg(null)}
                    onSave={async (updated) => {
                      await savePackageAdmin(updated);
                      addToast(`Updated "${updated.name}".`, 'success');
                      setEditingPkg(null);
                    }}
                  />
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[11px] uppercase text-[#C99A42]">{pkg.tier}</p>
                          <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{pkg.name}</h3>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#050705] border border-[#C99A42]/30 text-[#E8C77E]">
                          {pkg.available ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="font-mono-tabular text-lg text-[#E8C77E]">{formatInr(pkg.priceInr)}</p>
                      <p className="text-xs text-[#BDB8AA]">{pkg.deliveryTimeline}</p>
                      <button
                        type="button"
                        onClick={() => setEditingPkg(pkg)}
                        className="mt-2 px-3 py-1.5 rounded border border-[#C99A42]/40 text-xs text-[#E8C77E] hover:bg-[#10251A]"
                      >
                        Edit Pricing &amp; Availability
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Orders &amp; Payment Verification</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No orders found.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <OrderAdminRow key={ord.id} order={ord} onUpdate={handleUpdateOrder} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CUSTOMER DESIGN PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Customer Home Customization Projects</h2>
                {projects.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No customer projects submitted yet.</p>
                ) : (
                  <div className="space-y-4">
                    {projects.map((proj) => (
                      <ProjectAdminRow key={proj.id} project={proj} onUpdate={handleUpdateProject} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CONSULTATIONS */}
            {activeTab === 'consultations' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Consultation Bookings</h2>
                {consultations.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No consultation requests yet.</p>
                ) : (
                  <div className="space-y-4">
                    {consultations.map((con) => (
                      <ConsultationAdminRow
                        key={con.id}
                        consultation={con}
                        onUpdate={handleUpdateConsultation}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CUSTOMERS */}
            {activeTab === 'customers' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Registered Customers &amp; Roles</h2>
                <div className="rounded-lg border border-[#C99A42]/25 bg-[#0A1710] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#C99A42]/20 text-[#E8C77E] uppercase">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Mobile</th>
                        <th className="p-4">Orders</th>
                        <th className="p-4">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C99A42]/10">
                      {customers.map((c) => {
                        const orderCount = orders.filter((o) => o.userId === c.uid).length;
                        return (
                          <tr key={c.uid}>
                            <td className="p-4 text-[#F3EBDD]">{c.fullName}</td>
                            <td className="p-4 text-[#BDB8AA]">{c.email}</td>
                            <td className="p-4 font-mono-tabular text-[#BDB8AA]">{c.mobile || '—'}</td>
                            <td className="p-4 font-mono-tabular text-[#F3EBDD]">{orderCount}</td>
                            <td className="p-4">
                              <select
                                value={c.role}
                                onChange={(e) =>
                                  void handleUpdateCustomerRole(c, e.target.value as 'customer' | 'admin')
                                }
                                disabled={c.email.toLowerCase() === 'rishmigupta89@gmail.com'}
                                className="bg-[#050705] border border-[#C99A42]/35 rounded px-2.5 py-1 text-xs uppercase text-[#E8C77E] disabled:opacity-60"
                              >
                                <option value="customer">customer</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REVIEWS MODERATION */}
            {activeTab === 'reviews' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Customer Reviews Moderation</h2>
                {allReviews.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No customer-submitted reviews yet.</p>
                ) : (
                  <div className="space-y-3">
                    {allReviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-semibold text-[#F3EBDD]">
                              {rev.authorName} · <span className="text-[#E8C77E]">{rev.rating}★</span>
                            </p>
                            <p className="text-xs text-[#BDB8AA]">{rev.city || 'India'}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleReview(rev)}
                              className={`px-3 py-1 rounded text-xs border ${
                                rev.approved
                                  ? 'border-emerald-500/40 text-emerald-300 bg-emerald-950/30'
                                  : 'border-[#C99A42]/40 text-[#E8C77E] bg-[#050705]'
                              }`}
                            >
                              {rev.approved ? 'Approved' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev.id)}
                              className="p-1.5 text-[#BDB8AA] hover:text-red-400"
                              aria-label="Delete review"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#F3EBDD]/90">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CONTACT INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="space-y-5">
                <h2 className="font-serif-display text-3xl">Contact Messages &amp; Inquiries</h2>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-[#BDB8AA]">No inquiries logged in Firestore yet.</p>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((msg) => (
                      <InquiryAdminRow key={msg.id} inquiry={msg} onUpdate={handleUpdateInquiry} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function ProductFormModal({
  product,
  onUploadImage,
  onClose,
  onSave,
}: {
  product: Product;
  onUploadImage: (file: File) => Promise<string>;
  onClose: () => void;
  onSave: (p: Product) => Promise<void>;
}) {
  const [form, setForm] = useState<Product>(product);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const uploadedUrl = await onUploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: uploadedUrl, visualTheme: 'photo' }));
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 rounded-lg border border-[#E8C77E]/50 bg-[#0A1710] space-y-4"
    >
      <div className="flex justify-between items-center">
        <h3 className="font-serif-display text-2xl text-[#E8C77E]">Product Editor</h3>
        <button type="button" onClick={onClose} aria-label="Close">
          <X className="w-5 h-5 text-[#BDB8AA]" />
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Product Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Subcategory</label>
          <input
            type="text"
            required
            value={form.subCategory}
            onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Price (INR ₹)</label>
          <input
            type="number"
            min={0}
            required
            value={form.priceInr}
            onChange={(e) => setForm({ ...form, priceInr: Number(e.target.value) })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Stock</label>
          <input
            type="number"
            min={0}
            required
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Material</label>
          <input
            type="text"
            required
            value={form.material}
            onChange={(e) => setForm({ ...form, material: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Colour</label>
          <input
            type="text"
            required
            value={form.colour}
            onChange={(e) => setForm({ ...form, colour: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Dimensions</label>
          <input
            type="text"
            value={form.dimensions}
            onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Visual Theme</label>
          <select
            value={form.visualTheme || 'photo'}
            onChange={(e) => setForm({ ...form, visualTheme: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {VISUAL_THEMES.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2 pt-5">
          <input
            id="prod-featured"
            type="checkbox"
            checked={Boolean(form.featured)}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          <label htmlFor="prod-featured" className="text-xs text-[#F3EBDD]">
            Feature on Storefront Homepage
          </label>
        </div>

        <div className="sm:col-span-2 p-4 rounded border border-[#C99A42]/25 bg-[#050705] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="block text-xs text-[#E8C77E] font-medium">
              Product Photography (Upload File, Paste URL, or Choose Studio Plate)
            </label>
            <label className="px-3 py-1.5 rounded border border-[#C99A42]/50 text-xs text-[#E8C77E] hover:bg-[#10251A] cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Image File'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void handleFileChange(e)}
                className="hidden"
              />
            </label>
          </div>
          {uploadError && <p className="text-xs text-red-300">{uploadError}</p>}
          <div className="grid sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-3 aspect-[4/3] rounded overflow-hidden border border-[#C99A42]/25">
              <LuxuryVisualMedia
                imageUrl={form.imageUrl}
                alt={form.name || 'Preview'}
                visualTheme={form.visualTheme || 'photo'}
              />
            </div>
            <div className="sm:col-span-9 space-y-2">
              <select
                value={SAMPLE_IMAGES.some((i) => i.url === form.imageUrl) ? form.imageUrl : ''}
                onChange={(e) => {
                  if (e.target.value) setForm({ ...form, imageUrl: e.target.value });
                }}
                className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD]"
              >
                <option value="">-- Choose Curated Studio Photograph or Paste URL Below --</option>
                {SAMPLE_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>{img.label}</option>
                ))}
              </select>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="/uploads/products/... or https://..."
                className="w-full bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD]"
              />
            </div>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs text-[#BDB8AA] mb-1">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded border border-[#C99A42]/30 text-xs">
          Cancel
        </button>
        <button type="submit" disabled={saving || uploading} className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase">
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
}

function DesignFormModal({
  design,
  products,
  onClose,
  onSave,
}: {
  design: InteriorDesign;
  products: Product[];
  onClose: () => void;
  onSave: (d: InteriorDesign) => Promise<void>;
}) {
  const [form, setForm] = useState<InteriorDesign>(design);
  const [materialsText, setMaterialsText] = useState(design.materials.join(', '));
  const [furnitureText, setFurnitureText] = useState(design.furnitureSummary.join(', '));
  const [saving, setSaving] = useState(false);

  const toggleProduct = (id: string) => {
    const exists = form.linkedProductIds.includes(id);
    setForm({
      ...form,
      linkedProductIds: exists
        ? form.linkedProductIds.filter((x) => x !== id)
        : [...form.linkedProductIds, id].slice(0, 12),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        materials: materialsText.split(',').map((s) => s.trim()).filter(Boolean),
        furnitureSummary: furnitureText.split(',').map((s) => s.trim()).filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 rounded-lg border border-[#E8C77E]/50 bg-[#0A1710] space-y-4"
    >
      <div className="flex justify-between items-center">
        <h3 className="font-serif-display text-2xl text-[#E8C77E]">Interior Design Editor</h3>
        <button type="button" onClick={onClose} aria-label="Close">
          <X className="w-5 h-5 text-[#BDB8AA]" />
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Design Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Room Category</label>
          <select
            value={form.roomCategory}
            onChange={(e) => setForm({ ...form, roomCategory: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {ROOM_CATEGORIES.map((r) => (
              <option key={r.name} value={r.name}>{r.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Style</label>
          <select
            value={form.style}
            onChange={(e) => setForm({ ...form, style: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {INTERIOR_STYLES.map((s) => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Colour Palette</label>
          <select
            value={form.colourPalette}
            onChange={(e) => setForm({ ...form, colourPalette: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {COLOUR_PALETTES.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Estimated Budget (INR ₹)</label>
          <input
            type="number"
            min={0}
            required
            value={form.estimatedBudgetInr}
            onChange={(e) => setForm({ ...form, estimatedBudgetInr: Number(e.target.value) })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Recommended Dimensions</label>
          <input
            type="text"
            value={form.recommendedDimensions}
            onChange={(e) => setForm({ ...form, recommendedDimensions: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#BDB8AA] mb-1">Room Image Asset</label>
          <select
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          >
            {form.imageUrl && !SAMPLE_IMAGES.some((img) => img.url === form.imageUrl) && (
              <option value={form.imageUrl}>Current Unique Room Plate ({form.imageUrl})</option>
            )}
            {SAMPLE_IMAGES.map((img) => (
              <option key={img.url} value={img.url}>{img.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#BDB8AA] mb-1">Materials (comma-separated)</label>
          <input
            type="text"
            value={materialsText}
            onChange={(e) => setMaterialsText(e.target.value)}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#BDB8AA] mb-1">Furniture Summary (comma-separated)</label>
          <input
            type="text"
            value={furnitureText}
            onChange={(e) => setFurnitureText(e.target.value)}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#BDB8AA] mb-1">
            Linked Products for &ldquo;Shop This Look&rdquo; ({form.linkedProductIds.length} selected)
          </label>
          <div className="max-h-36 overflow-y-auto grid sm:grid-cols-2 gap-1.5 p-2 rounded bg-[#050705] border border-[#C99A42]/25">
            {products.slice(0, 24).map((p) => {
              const checked = form.linkedProductIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.id)}
                  className={`flex items-center gap-2 px-2 py-1 rounded text-left text-xs ${
                    checked ? 'bg-[#10251A] text-[#E8C77E]' : 'text-[#BDB8AA] hover:text-[#F3EBDD]'
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 ${checked ? 'opacity-100' : 'opacity-20'}`} />
                  <span className="truncate">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded border border-[#C99A42]/30 text-xs">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase">
          {saving ? 'Saving...' : 'Save Design'}
        </button>
      </div>
    </form>
  );
}

function PackageFormModal({
  pkg,
  onClose,
  onSave,
}: {
  pkg: DesignPackage;
  onClose: () => void;
  onSave: (p: DesignPackage) => Promise<void>;
}) {
  const [form, setForm] = useState<DesignPackage>(pkg);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 rounded-lg border border-[#E8C77E]/50 bg-[#0A1710] space-y-4"
    >
      <div className="flex justify-between items-center">
        <h3 className="font-serif-display text-2xl text-[#E8C77E]">Edit Package: {pkg.name}</h3>
        <button type="button" onClick={onClose} aria-label="Close">
          <X className="w-5 h-5 text-[#BDB8AA]" />
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Price (INR ₹)</label>
          <input
            type="number"
            min={0}
            required
            value={form.priceInr}
            onChange={(e) => setForm({ ...form, priceInr: Number(e.target.value) })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#BDB8AA] mb-1">Delivery Timeline</label>
          <input
            type="text"
            required
            value={form.deliveryTimeline}
            onChange={(e) => setForm({ ...form, deliveryTimeline: e.target.value })}
            className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            id="pkg-available"
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm({ ...form, available: e.target.checked })}
          />
          <label htmlFor="pkg-available" className="text-xs text-[#F3EBDD]">
            Package available for purchase
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded border border-[#C99A42]/30 text-xs">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-gold-gradient px-5 py-2 rounded text-xs font-semibold uppercase">
          {saving ? 'Updating...' : 'Save Package'}
        </button>
      </div>
    </form>
  );
}

function OrderAdminRow({
  order,
  onUpdate,
}: {
  order: Order;
  onUpdate: (
    orderId: string,
    orderStatus: Order['orderStatus'],
    paymentStatus: Order['paymentStatus']
  ) => Promise<void>;
}) {
  const [orderStatus, setOrderStatus] = useState<Order['orderStatus']>(order.orderStatus);
  const [paymentStatus, setPaymentStatus] = useState<Order['paymentStatus']>(order.paymentStatus);

  return (
    <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <p className="font-mono-tabular text-xs text-[#E8C77E]">{order.orderRef}</p>
          <h3 className="font-serif-display text-xl text-[#F3EBDD]">
            {order.customerName} ({order.orderType})
          </h3>
          <p className="text-xs text-[#BDB8AA]">
            {formatDateReadable(order.createdAt)} · {order.paymentMethod.toUpperCase()} · {order.pinCode || 'Digital'}
          </p>
        </div>
        <p className="font-mono-tabular text-lg text-[#E8C77E]">{formatInr(order.totalInr)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#C99A42]/15 text-xs">
        <select
          value={orderStatus}
          onChange={(e) => setOrderStatus(e.target.value as Order['orderStatus'])}
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-1.5 text-[#F3EBDD]"
        >
          {[
            'pending',
            'placed',
            'confirmed',
            'processing',
            'in_design',
            'shipped',
            'out_for_delivery',
            'delivered',
            'cancelled',
          ].map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value as Order['paymentStatus'])}
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-1.5 text-[#F3EBDD]"
        >
          {['pending', 'paid', 'failed', 'refunded'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onUpdate(order.id, orderStatus, paymentStatus)}
          className="btn-gold-gradient px-4 py-1.5 rounded font-semibold uppercase"
        >
          Save Status
        </button>
        <Link
          to={`/orders/${order.id}`}
          className="ml-auto text-[#E8C77E] hover:underline"
        >
          View Invoice →
        </Link>
      </div>
    </div>
  );
}

function ProjectAdminRow({
  project,
  onUpdate,
}: {
  project: DesignProject;
  onUpdate: (
    projectId: string,
    status: DesignProject['status'],
    assignedDesigner: string,
    deliverablesNote: string
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<DesignProject['status']>(project.status);
  const [designer, setDesigner] = useState(project.assignedDesigner || 'Ananya Deshmukh (Senior Architect)');
  const [note, setNote] = useState(project.deliverablesNote || '');

  return (
    <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
      <div>
        <h3 className="font-serif-display text-2xl text-[#E8C77E]">{project.projectTitle}</h3>
        <p className="text-xs text-[#BDB8AA]">
          {project.propertyType} · {project.bhkConfig} · {project.style} · {project.budgetRange}
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as DesignProject['status'])}
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        >
          {['draft', 'submitted', 'in_review', 'in_design', 'delivered', 'completed'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="text"
          value={designer}
          onChange={(e) => setDesigner(e.target.value)}
          placeholder="Assigned Designer Name"
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        />
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Deliverables or concept note for client..."
        className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-xs text-[#F3EBDD]"
      />
      <button
        type="button"
        onClick={() => onUpdate(project.id, status, designer, note)}
        className="btn-gold-gradient px-4 py-1.5 rounded text-xs font-semibold uppercase"
      >
        Update Project
      </button>
    </div>
  );
}

function ConsultationAdminRow({
  consultation,
  onUpdate,
}: {
  consultation: Consultation;
  onUpdate: (id: string, status: Consultation['status'], scheduledSlot: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<Consultation['status']>(consultation.status);
  const [slot, setSlot] = useState(consultation.scheduledSlot || '');

  return (
    <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
      <div>
        <p className="font-mono-tabular text-xs text-[#C99A42]">{consultation.bookingRef}</p>
        <h3 className="font-serif-display text-xl text-[#F3EBDD]">
          {consultation.fullName} — {consultation.serviceType}
        </h3>
        <p className="text-xs text-[#BDB8AA]">
          {consultation.email} · {consultation.phone} · Preferred: {consultation.preferredDate}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 text-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Consultation['status'])}
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        >
          {['pending', 'approved', 'scheduled', 'completed', 'rejected'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="text"
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
          placeholder="Confirmed slot (e.g. 22 Dec, 4:00 PM IST)"
          className="flex-1 min-w-[200px] bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        />
        <button
          type="button"
          onClick={() => onUpdate(consultation.id, status, slot)}
          className="btn-gold-gradient px-4 py-2 rounded font-semibold uppercase"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function InquiryAdminRow({
  inquiry,
  onUpdate,
}: {
  inquiry: ContactMessage;
  onUpdate: (id: string, status: ContactMessage['status'], adminReply: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<ContactMessage['status']>(inquiry.status);
  const [reply, setReply] = useState(inquiry.adminReply || '');

  return (
    <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
      <div>
        <h3 className="font-serif-display text-xl text-[#E8C77E]">{inquiry.subject}</h3>
        <p className="text-xs text-[#BDB8AA]">
          {inquiry.name} ({inquiry.email}) {inquiry.phone ? `· ${inquiry.phone}` : ''}
        </p>
      </div>
      <p className="text-xs text-[#F3EBDD]/90">{inquiry.message}</p>
      <div className="flex flex-wrap gap-3 text-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ContactMessage['status'])}
          className="bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        >
          {['new', 'replied', 'closed'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Studio response note..."
          className="flex-1 min-w-[220px] bg-[#050705] border border-[#C99A42]/30 rounded px-3 py-2 text-[#F3EBDD]"
        />
        <button
          type="button"
          onClick={() => onUpdate(inquiry.id, status, reply)}
          className="btn-gold-gradient px-4 py-2 rounded font-semibold uppercase"
        >
          Update
        </button>
      </div>
    </div>
  );
}
