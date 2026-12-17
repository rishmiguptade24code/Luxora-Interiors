import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEMO_REVIEWS,
  SEED_DESIGNS,
  SEED_PACKAGES,
  SEED_PRODUCTS,
} from '../data/catalogSeed';
import type { DesignPackage, InteriorDesign, Product, Review } from '../types/luxora';

interface CatalogContextValue {
  products: Product[];
  designs: InteriorDesign[];
  packages: DesignPackage[];
  reviews: Review[];
  loading: boolean;
  refreshCatalog: () => Promise<void>;
  saveProductAdmin: (product: Product) => Promise<void>;
  deleteProductAdmin: (productId: string) => Promise<void>;
  saveDesignAdmin: (design: InteriorDesign) => Promise<void>;
  deleteDesignAdmin: (designId: string) => Promise<void>;
  savePackageAdmin: (pkg: DesignPackage) => Promise<void>;
  syncSeedCatalogToFirestore: () => Promise<number>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [designs, setDesigns] = useState<InteriorDesign[]>(SEED_DESIGNS);
  const [packages, setPackages] = useState<DesignPackage[]>(SEED_PACKAGES);
  const [reviews, setReviews] = useState<Review[]>(DEMO_REVIEWS);
  const [loading, setLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [prodSnap, desSnap, pkgSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(100))),
        getDocs(query(collection(db, 'interior_designs'), limit(100))),
        getDocs(query(collection(db, 'design_packages'), limit(50))),
        getDocs(query(collection(db, 'reviews'), where('approved', '==', true), limit(50))),
      ]);

      // Merge Firestore overrides/additions with baseline catalog
      const prodMap = new Map<string, Product>(SEED_PRODUCTS.map((p) => [p.id, p]));
      prodSnap.forEach((d) => {
        const data = d.data() as Product;
        if (data.deleted) {
          prodMap.delete(d.id);
        } else {
          const seedMatch = prodMap.get(d.id);
          const cleanImageUrl =
            data.imageUrl && !data.imageUrl.startsWith('atelier://')
              ? data.imageUrl
              : seedMatch?.imageUrl || data.imageUrl;
          prodMap.set(d.id, {
            ...data,
            id: d.id,
            imageUrl: cleanImageUrl,
            visualTheme: 'photo',
          });
        }
      });
      setProducts(Array.from(prodMap.values()));

      const desMap = new Map<string, InteriorDesign>(SEED_DESIGNS.map((x) => [x.id, x]));
      desSnap.forEach((d) => {
        const data = d.data() as InteriorDesign;
        if (data.deleted) {
          desMap.delete(d.id);
        } else {
          const seedMatch = desMap.get(d.id);
          const cleanImageUrl =
            data.imageUrl && !data.imageUrl.startsWith('atelier://')
              ? data.imageUrl
              : seedMatch?.imageUrl || data.imageUrl;
          desMap.set(d.id, {
            ...data,
            id: d.id,
            imageUrl: cleanImageUrl,
            visualTheme: 'photo',
          });
        }
      });
      setDesigns(Array.from(desMap.values()));

      const pkgMap = new Map<string, DesignPackage>(SEED_PACKAGES.map((x) => [x.id, x]));
      pkgSnap.forEach((d) => {
        const data = d.data() as DesignPackage;
        pkgMap.set(d.id, { ...data, id: d.id });
      });
      setPackages(Array.from(pkgMap.values()));

      const liveReviews: Review[] = [];
      revSnap.forEach((d) => {
        liveReviews.push({ ...(d.data() as Review), id: d.id });
      });
      setReviews([...liveReviews, ...DEMO_REVIEWS]);
    } catch (err) {
      console.error('Catalog refresh warning (falling back to baseline seed):', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const saveProductAdmin = async (product: Product) => {
    const cleanId = product.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const existing = products.find((p) => p.id === cleanId);
    const payload = {
      id: cleanId,
      name: product.name,
      slug: product.slug || cleanId,
      category: product.category,
      subCategory: product.subCategory || '',
      roomType: product.roomType || '',
      priceInr: Number(product.priceInr),
      originalPriceInr: Number(product.originalPriceInr || product.priceInr),
      discountPercent: Number(product.discountPercent || 0),
      rating: Number(product.rating || 4.8),
      reviewCount: Math.round(Number(product.reviewCount || 1)),
      stock: Math.round(Number(product.stock || 0)),
      material: product.material,
      colour: product.colour,
      brand: product.brand || 'LUXORA Atelier',
      dimensions: product.dimensions || '',
      description: product.description || '',
      imageUrl: product.imageUrl,
      visualTheme: product.visualTheme || 'photo',
      featured: Boolean(product.featured),
      deleted: false,
      createdAt: existing?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'products', cleanId), payload);
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${cleanId}`);
    }
  };

  const deleteProductAdmin = async (productId: string) => {
    const existing = products.find((p) => p.id === productId);
    if (!existing) return;
    try {
      await setDoc(doc(db, 'products', productId), {
        ...existing,
        id: productId,
        deleted: true,
        createdAt: existing.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const saveDesignAdmin = async (design: InteriorDesign) => {
    const cleanId = design.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const existing = designs.find((d) => d.id === cleanId);
    const payload = {
      id: cleanId,
      title: design.title,
      roomCategory: design.roomCategory,
      subCategory: design.subCategory || design.roomCategory,
      style: design.style,
      colourPalette: design.colourPalette,
      propertySuitability: design.propertySuitability || '2 BHK, 3 BHK',
      minAreaSqFt: Number(design.minAreaSqFt || 100),
      maxAreaSqFt: Number(design.maxAreaSqFt || 350),
      recommendedDimensions: design.recommendedDimensions || '12 ft × 14 ft',
      estimatedBudgetInr: Number(design.estimatedBudgetInr),
      budgetTier: design.budgetTier || '₹1,00,000–₹3,00,000',
      description: design.description || '',
      imageUrl: design.imageUrl,
      materials: (design.materials || []).slice(0, 15),
      furnitureSummary: (design.furnitureSummary || []).slice(0, 15),
      lightingSuggestions: design.lightingSuggestions || '',
      linkedProductIds: (design.linkedProductIds || []).slice(0, 15),
      popular: Boolean(design.popular),
      deleted: false,
      createdAt: existing?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'interior_designs', cleanId), payload);
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `interior_designs/${cleanId}`);
    }
  };

  const deleteDesignAdmin = async (designId: string) => {
    const existing = designs.find((d) => d.id === designId);
    if (!existing) return;
    try {
      await setDoc(doc(db, 'interior_designs', designId), {
        ...existing,
        id: designId,
        deleted: true,
        createdAt: existing.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `interior_designs/${designId}`);
    }
  };

  const savePackageAdmin = async (pkg: DesignPackage) => {
    const cleanId = pkg.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const existing = packages.find((p) => p.id === cleanId);
    const payload = {
      id: cleanId,
      name: pkg.name,
      tier: pkg.tier,
      description: pkg.description || '',
      suitablePropertyTypes: pkg.suitablePropertyTypes || '',
      includedRooms: pkg.includedRooms || '',
      pricingMethod: pkg.pricingMethod || '',
      priceInr: Number(pkg.priceInr),
      deliveryTimeline: pkg.deliveryTimeline,
      deliverables: (pkg.deliverables || []).slice(0, 15),
      termsSummary: pkg.termsSummary || '',
      available: Boolean(pkg.available),
      createdAt: existing?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'design_packages', cleanId), payload);
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `design_packages/${cleanId}`);
    }
  };

  const syncSeedCatalogToFirestore = async () => {
    let count = 0;
    for (const p of SEED_PRODUCTS.slice(0, 10)) {
      await saveProductAdmin(p);
      count += 1;
    }
    for (const d of SEED_DESIGNS.slice(0, 10)) {
      await saveDesignAdmin(d);
      count += 1;
    }
    for (const pkg of SEED_PACKAGES) {
      await savePackageAdmin(pkg);
      count += 1;
    }
    return count;
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        designs,
        packages,
        reviews,
        loading,
        refreshCatalog,
        saveProductAdmin,
        deleteProductAdmin,
        saveDesignAdmin,
        deleteDesignAdmin,
        savePackageAdmin,
        syncSeedCatalogToFirestore,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
