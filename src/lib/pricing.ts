import type { CartItem, CouponValidationResult } from '../types/luxora';

export interface DemoCouponDef {
  code: string;
  discountPercent: number;
  minOrderInr: number;
  expiresAt: string;
  isDemo: boolean;
  description: string;
}

export const DEMO_COUPONS: Record<string, DemoCouponDef> = {
  WELCOME10: {
    code: 'WELCOME10',
    discountPercent: 10,
    minOrderInr: 5000,
    expiresAt: '2027-12-31',
    isDemo: true,
    description: '10% off on orders of ₹5,000 or more (Demo)',
  },
  LUXORA10: {
    code: 'LUXORA10',
    discountPercent: 10,
    minOrderInr: 15000,
    expiresAt: '2027-12-31',
    isDemo: true,
    description: '10% off on orders of ₹15,000 or more (Demo)',
  },
  WELCOME5: {
    code: 'WELCOME5',
    discountPercent: 5,
    minOrderInr: 1000,
    expiresAt: '2027-12-31',
    isDemo: true,
    description: '5% off on orders of ₹1,000 or more (Demo)',
  },
  EXPIRED20: {
    code: 'EXPIRED20',
    discountPercent: 20,
    minOrderInr: 1000,
    expiresAt: '2025-01-01',
    isDemo: true,
    description: 'Expired demo coupon for expiry validation testing',
  },
};

export const METRO_PIN_PREFIXES = ['11', '40', '56', '60', '50', '70', '41', '38', '12', '20'];

// Authoritative baseline catalog prices (INR) with zero asset imports for safe server-side execution
export const SEED_CATALOG_PRICES: Record<string, { priceInr: number; itemType: 'product' | 'package' }> = {
  prod_sofa_beige_curved: { priceInr: 114999, itemType: 'product' },
  prod_sofa_terracotta_3str: { priceInr: 58999, itemType: 'product' },
  prod_sofa_grey_2str: { priceInr: 29999, itemType: 'product' },
  prod_velvet_sofa_emerald: { priceInr: 84990, itemType: 'product' },
  prod_bed_navy_royal: { priceInr: 74999, itemType: 'product' },
  prod_bed_japandi_ash: { priceInr: 44999, itemType: 'product' },
  prod_bed_blush_boucle: { priceInr: 36999, itemType: 'product' },
  prod_bed_black_gold: { priceInr: 86900, itemType: 'product' },
  prod_bed_ivory_linen: { priceInr: 62999, itemType: 'product' },
  prod_wardrobe_fluted_glass: { priceInr: 88500, itemType: 'product' },
  prod_wardrobe_ivory_mirror: { priceInr: 54999, itemType: 'product' },
  prod_wardrobe_nordic_ash: { priceInr: 34999, itemType: 'product' },
  prod_dining_set_6seater: { priceInr: 96000, itemType: 'product' },
  prod_dining_scandi_oak: { priceInr: 64500, itemType: 'product' },
  prod_coffee_table_nero: { priceInr: 18499, itemType: 'product' },
  prod_coffee_travertine: { priceInr: 15999, itemType: 'product' },
  prod_coffee_nesting_black: { priceInr: 8999, itemType: 'product' },
  prod_chair_woven_cane: { priceInr: 15499, itemType: 'product' },
  prod_chair_royal_blue: { priceInr: 22999, itemType: 'product' },
  prod_chair_cream_boucle: { priceInr: 13499, itemType: 'product' },
  prod_side_travertine: { priceInr: 7999, itemType: 'product' },
  prod_side_walnut_c: { priceInr: 5499, itemType: 'product' },
  prod_tv_walnut_floating: { priceInr: 28999, itemType: 'product' },
  prod_tv_scandi_cane: { priceInr: 22499, itemType: 'product' },
  prod_cabinet_carrara_oak: { priceInr: 185000, itemType: 'product' },
  prod_cabinet_matte_black: { priceInr: 195000, itemType: 'product' },
  prod_cabinet_sage_shaker: { priceInr: 165000, itemType: 'product' },
  prod_kitchen_jars_glass: { priceInr: 2499, itemType: 'product' },
  prod_kitchen_acacia_masala: { priceInr: 1899, itemType: 'product' },
  prod_chandelier_alabaster_ring: { priceInr: 29999, itemType: 'product' },
  prod_pendant_nordic_white: { priceInr: 6499, itemType: 'product' },
  prod_pendant_industrial_cage: { priceInr: 7899, itemType: 'product' },
  prod_lamp_ivory_ceramic: { priceInr: 3499, itemType: 'product' },
  prod_lamp_lavender_pleated: { priceInr: 2299, itemType: 'product' },
  prod_lamp_matte_mushroom: { priceInr: 1899, itemType: 'product' },
  prod_floorlamp_brass_arch: { priceInr: 12499, itemType: 'product' },
  prod_floorlamp_akari_paper: { priceInr: 5999, itemType: 'product' },
  prod_living_rug_handknotted: { priceInr: 11999, itemType: 'product' },
  prod_rug_oatmeal_wool: { priceInr: 8499, itemType: 'product' },
  prod_rug_terracotta_kilim: { priceInr: 3999, itemType: 'product' },
  prod_rug_indigo_runner: { priceInr: 2199, itemType: 'product' },
  prod_curtain_sand_sheer: { priceInr: 4499, itemType: 'product' },
  prod_curtain_blush_blackout: { priceInr: 3699, itemType: 'product' },
  prod_blind_bamboo_roman: { priceInr: 2799, itemType: 'product' },
  prod_art_beige_relief: { priceInr: 6499, itemType: 'product' },
  prod_art_navy_gold: { priceInr: 4899, itemType: 'product' },
  prod_mirror_backlit_arch: { priceInr: 11499, itemType: 'product' },
  prod_mirror_sunburst_brass: { priceInr: 7999, itemType: 'product' },
  prod_vase_terracotta_amphora: { priceInr: 2199, itemType: 'product' },
  prod_vase_fluted_white: { priceInr: 1499, itemType: 'product' },
  prod_planter_brass_stand: { priceInr: 5499, itemType: 'product' },
  prod_planter_olive_cement: { priceInr: 4299, itemType: 'product' },
  prod_cushion_oatmeal_throw: { priceInr: 1299, itemType: 'product' },
  prod_cushion_pink_lavender: { priceInr: 899, itemType: 'product' },
  prod_cushion_indigo_block: { priceInr: 649, itemType: 'product' },
  prod_office_study_desk: { priceInr: 48900, itemType: 'product' },
  prod_shelf_ladder_bookcase: { priceInr: 14999, itemType: 'product' },
  prod_shelf_floating_oak: { priceInr: 3899, itemType: 'product' },
  prod_vanity_carrara_oak: { priceInr: 42000, itemType: 'product' },
  prod_vanity_matte_black: { priceInr: 34500, itemType: 'product' },
  prod_mandir_carved_teak: { priceInr: 24999, itemType: 'product' },
  pkg_basic_room: { priceInr: 14999, itemType: 'package' },
  pkg_individual_room: { priceInr: 24999, itemType: 'package' },
  pkg_premium_2bhk: { priceInr: 49999, itemType: 'package' },
  pkg_luxury_3bhk: { priceInr: 89999, itemType: 'package' },
  pkg_complete_home: { priceInr: 129999, itemType: 'package' },
  pkg_custom_bespoke: { priceInr: 39999, itemType: 'package' },
};

export function makeCartItemId(baseId: string, variant?: string): string {
  if (!variant || !variant.trim()) return baseId;
  const slug = variant
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug ? `${baseId}__var_${slug}` : baseId;
}

export function extractCatalogBaseId(item: Pick<CartItem, 'id' | 'productId'>): string {
  if (item.productId && item.productId.trim()) return item.productId.trim();
  const idx = item.id.indexOf('__var_');
  return idx >= 0 ? item.id.slice(0, idx) : item.id;
}

export function validateCouponCode(codeInput: string, subtotalInr: number): CouponValidationResult {
  const code = codeInput.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountPercent: 0,
      discountInr: 0,
      minOrderInr: 0,
      expiresAt: '',
      isDemo: true,
      message: 'Please enter a coupon code.',
    };
  }

  const def = DEMO_COUPONS[code];
  if (!def) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      discountInr: 0,
      minOrderInr: 0,
      expiresAt: '',
      isDemo: true,
      message: 'Invalid coupon code. Available demo codes: WELCOME10, LUXORA10, WELCOME5.',
    };
  }

  const expiryMs = new Date(`${def.expiresAt}T23:59:59Z`).getTime();
  if (Date.now() > expiryMs) {
    return {
      valid: false,
      code: def.code,
      discountPercent: def.discountPercent,
      discountInr: 0,
      minOrderInr: def.minOrderInr,
      expiresAt: def.expiresAt,
      isDemo: def.isDemo,
      message: `Coupon ${def.code} expired on ${def.expiresAt}.`,
    };
  }

  if (subtotalInr < def.minOrderInr) {
    return {
      valid: false,
      code: def.code,
      discountPercent: def.discountPercent,
      discountInr: 0,
      minOrderInr: def.minOrderInr,
      expiresAt: def.expiresAt,
      isDemo: def.isDemo,
      message: `Minimum order of ₹${def.minOrderInr.toLocaleString('en-IN')} required for ${def.code}.`,
    };
  }

  const discountInr = Math.round((subtotalInr * def.discountPercent) / 100);
  return {
    valid: true,
    code: def.code,
    discountPercent: def.discountPercent,
    discountInr,
    minOrderInr: def.minOrderInr,
    expiresAt: def.expiresAt,
    isDemo: def.isDemo,
    message: `Demo coupon ${def.code} (${def.discountPercent}% off) applied.`,
  };
}

export interface OrderPricingBreakdown {
  subtotalInr: number;
  discountInr: number;
  couponResult: CouponValidationResult | null;
  taxInr: number;
  deliveryInr: number;
  totalInr: number;
  orderType: 'physical' | 'package' | 'mixed';
  estimatedDelivery: string;
}

export function calculateOrderTotals(params: {
  items: Array<Pick<CartItem, 'priceInr' | 'quantity' | 'itemType'>>;
  couponCode?: string;
  pinCode?: string;
  deliveryMethod?: 'standard' | 'white_glove';
}): OrderPricingBreakdown {
  const subtotalInr = params.items.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.priceInr)) * Math.max(1, Math.round(item.quantity)),
    0
  );

  const couponResult = params.couponCode?.trim()
    ? validateCouponCode(params.couponCode, subtotalInr)
    : null;
  const discountInr = couponResult && couponResult.valid ? couponResult.discountInr : 0;

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const taxInr = Math.round(taxableInr * 0.18);

  const hasPhysical = params.items.some((i) => i.itemType === 'product');
  const hasPackages = params.items.some((i) => i.itemType === 'package');
  const orderType: 'physical' | 'package' | 'mixed' =
    hasPhysical && hasPackages ? 'mixed' : hasPackages ? 'package' : 'physical';

  const cleanPin = (params.pinCode || '').trim();
  const isMetro = cleanPin.length >= 2 && METRO_PIN_PREFIXES.includes(cleanPin.slice(0, 2));

  const deliveryInr =
    !hasPhysical || subtotalInr === 0 || taxableInr >= 25000 ? 0 : isMetro ? 0 : 999;

  const totalInr = Math.max(0, taxableInr + taxInr + deliveryInr);

  let estimatedDelivery = '5–9 business days (Pan-India Insured Dispatch)';
  if (!hasPhysical) {
    estimatedDelivery = 'Digital design onboarding within 24 hours';
  } else if (cleanPin && isMetro) {
    estimatedDelivery =
      params.deliveryMethod === 'white_glove'
        ? '3–5 business days (White-Glove Metro Placement)'
        : '3–5 business days (Insured Metro Dispatch)';
  } else if (hasPackages) {
    estimatedDelivery = 'Digital kickoff within 24h · Furniture 5–9 business days';
  }

  return {
    subtotalInr,
    discountInr,
    couponResult,
    taxInr,
    deliveryInr,
    totalInr,
    orderType,
    estimatedDelivery,
  };
}
