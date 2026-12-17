export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoomSpecification {
  id: string;
  roomName: string;
  roomType: string;
  lengthFt: number;
  widthFt: number;
  heightFt?: number;
  areaSqFt: number;
  doors: number;
  windows: number;
  existingFurniture: string;
  requirements: string;
}

export interface HomeProfile {
  id: string;
  userId: string;
  name: string;
  propertyType: string;
  bhkConfig: string;
  preferredStyle?: string;
  colourPalette?: string;
  budgetRange?: string;
  roomsCount?: number;
  totalAreaSqFt?: number;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProductCategory =
  | 'Living Room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Lighting'
  | 'Home Decor'
  | 'Bathroom'
  | 'Other Furniture';

export type VisualKind =
  | 'photo'
  | 'sofa'
  | 'table'
  | 'bed'
  | 'wardrobe'
  | 'lighting'
  | 'kitchen'
  | 'decor'
  | 'rug'
  | 'bathroom'
  | 'office'
  | 'balcony'
  | 'dining';

export interface Product {
  id: string;
  name: string;
  slug?: string;
  category: ProductCategory | string;
  subCategory: string;
  roomType: string;
  priceInr: number;
  originalPriceInr?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  material: string;
  colour: string;
  availableColours?: string[];
  brand: string;
  dimensions: string;
  description: string;
  imageUrl: string;
  visualTheme?: VisualKind | string;
  featured?: boolean;
  deleted?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type RoomCategory =
  | 'Living Room'
  | 'Bedroom'
  | 'Modular Kitchen'
  | 'Dining Room'
  | 'Bathroom'
  | 'Balcony'
  | 'Home Office'
  | 'Kids Room'
  | 'Pooja Room'
  | 'Entrance & Foyer'
  | 'Walk-in Wardrobe'
  | 'Complete Home';

export interface InteriorDesign {
  id: string;
  title: string;
  roomCategory: RoomCategory | string;
  subCategory: string;
  style: string;
  colourPalette: string;
  propertySuitability: string;
  minAreaSqFt: number;
  maxAreaSqFt: number;
  recommendedDimensions: string;
  estimatedBudgetInr: number;
  budgetTier: string;
  description: string;
  imageUrl: string;
  visualTheme?: VisualKind | string;
  materials: string[];
  furnitureSummary: string[];
  lightingSuggestions: string;
  linkedProductIds: string[];
  popular?: boolean;
  deleted?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DesignPackage {
  id: string;
  name: string;
  tier: string;
  description: string;
  suitablePropertyTypes: string;
  includedRooms: string;
  pricingMethod: string;
  priceInr: number;
  deliveryTimeline: string;
  deliverables: string[];
  termsSummary: string;
  available: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DesignProject {
  id: string;
  userId: string;
  projectTitle: string;
  propertyType: string;
  bhkConfig: string;
  scope: string;
  rooms: RoomSpecification[];
  style: string;
  colourPalette: string;
  budgetRange: string;
  budgetMaxInr: number;
  customInstructions?: string;
  selectedDesignId?: string;
  assignedDesigner?: string;
  deliverablesNote?: string;
  status: 'draft' | 'submitted' | 'in_review' | 'in_design' | 'delivered' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Consultation {
  id: string;
  userId: string;
  bookingRef: string;
  serviceType: string;
  fullName: string;
  email: string;
  phone: string;
  propertyType?: string;
  bhkConfig?: string;
  roomType?: string;
  roomDimensions?: string;
  budget?: string;
  interiorStyle?: string;
  preferredDate: string;
  instructions?: string;
  status: 'pending' | 'approved' | 'scheduled' | 'completed' | 'rejected';
  scheduledSlot?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  id: string;
  productId?: string;
  variant?: string;
  itemType: 'product' | 'package';
  title: string;
  subtitle: string;
  priceInr: number;
  quantity: number;
  imageUrl: string;
  visualTheme?: string;
  roomContext?: string;
}

export type OrderStatus =
  | 'pending'
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'in_design'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountPercent: number;
  discountInr: number;
  minOrderInr: number;
  expiresAt: string;
  isDemo: boolean;
  message: string;
}

export interface Order {
  id: string;
  userId: string;
  orderRef: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  pinCode?: string;
  orderType: 'physical' | 'package' | 'mixed';
  items: CartItem[];
  subtotalInr: number;
  discountInr: number;
  couponCode?: string;
  taxInr?: number;
  deliveryInr: number;
  totalInr: number;
  deliveryMethod?: string;
  estimatedDelivery?: string;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WishlistItem {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'product' | 'design' | 'package';
  title: string;
  subtitle?: string;
  priceInr?: number;
  imageUrl?: string;
  createdAt?: unknown;
}

export interface AiDesignConcept {
  id?: string;
  userId?: string;
  title: string;
  roomCategory: string;
  style: string;
  colourPalette: string;
  dimensions: string;
  budget: string;
  instructions: string;
  conceptSummary: string;
  architecturalPreservationNote?: string;
  colourPaletteBreakdown?: Array<{ name: string; hex: string; application: string }>;
  materials: string[];
  furnitureRecommendations: string[];
  lightingSuggestions: string;
  estimatedCostInr: number;
  recommendedCategories?: string[];
  hasGeneratedImage: boolean;
  generatedImageDataUrl?: string | null;
  imageNotice?: string;
  createdAt?: unknown;
}

export interface Review {
  id: string;
  userId: string;
  authorName: string;
  city?: string;
  targetType: 'product' | 'design' | 'service';
  targetId?: string;
  rating: number;
  comment: string;
  approved: boolean;
  isDemo?: boolean;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  adminReply?: string;
  createdAt?: unknown;
}
