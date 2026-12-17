import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import {
  SEED_CATALOG_PRICES,
  calculateOrderTotals,
  extractCatalogBaseId,
  validateCouponCode,
} from './src/lib/pricing.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface FirebaseClientConfig {
  projectId?: string;
  apiKey?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseClientConfig {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw) as FirebaseClientConfig;
  } catch {
    return {};
  }
}

const FIREBASE_CONFIG = loadFirebaseConfig();
const BOOTSTRAP_ADMIN_EMAIL = 'rishmigupta89@gmail.com';
const UPLOADS_ROOT = path.resolve(__dirname, 'public/uploads');
const PRODUCT_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'products');
fs.mkdirSync(PRODUCT_UPLOADS_DIR, { recursive: true });

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Simple sliding-window rate limiter per IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const bucket = rateBuckets.get(ip);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment before trying again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface GuestInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
}

const guestInquiries: GuestInquiry[] = [];
const guestSubscribers = new Set<string>();
const verifiedPaymentIds = new Set<string>();
const pendingRazorpayOrders = new Map<string, { amountPaise: number; receipt: string; createdAt: number }>();

interface AuthedAdminRequest extends Request {
  adminUser?: { uid: string; email: string };
}

async function requireAdmin(req: AuthedAdminRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication token required for admin operations.' });
    return;
  }
  const idToken = match[1].trim();
  const apiKey = FIREBASE_CONFIG.apiKey;
  if (!apiKey) {
    res.status(500).json({ error: 'Firebase configuration missing on server.' });
    return;
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    const lookupData = (await lookupRes.json()) as {
      users?: Array<{ localId: string; email?: string; emailVerified?: boolean }>;
    };
    const fbUser = lookupData.users?.[0];
    if (!lookupRes.ok || !fbUser?.localId) {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }

    const email = (fbUser.email || '').toLowerCase();
    let isAuthorized = email === BOOTSTRAP_ADMIN_EMAIL && fbUser.emailVerified === true;

    if (!isAuthorized && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.firestoreDatabaseId) {
      const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/${FIREBASE_CONFIG.firestoreDatabaseId}/documents/admins/${encodeURIComponent(fbUser.localId)}`;
      const adminRes = await fetch(adminDocUrl, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (adminRes.ok) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      res.status(403).json({ error: 'Administrator privileges are required.' });
      return;
    }

    req.adminUser = { uid: fbUser.localId, email: fbUser.email || '' };
    next();
  } catch {
    res.status(401).json({ error: 'Unable to verify administrator credentials.' });
  }
}

interface CheckoutItemInput {
  id: string;
  productId?: string;
  variant?: string;
  itemType: 'product' | 'package';
  quantity: number;
  priceInr?: number;
}

async function resolveAuthoritativeItems(rawItems: unknown[]): Promise<CheckoutItemInput[]> {
  const resolved: CheckoutItemInput[] = [];
  for (const raw of rawItems.slice(0, 30)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const productId = typeof item.productId === 'string' ? item.productId.trim() : undefined;
    const variant = typeof item.variant === 'string' ? item.variant.trim() : undefined;
    const itemType = item.itemType === 'package' ? 'package' : 'product';
    const quantity = Math.min(20, Math.max(1, Math.round(Number(item.quantity) || 1)));
    if (!id) continue;

    const baseId = extractCatalogBaseId({ id, productId });
    const seedEntry = SEED_CATALOG_PRICES[baseId];
    let authoritativePrice: number | null = seedEntry ? seedEntry.priceInr : null;

    if (authoritativePrice === null && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.firestoreDatabaseId) {
      const col = itemType === 'package' ? 'design_packages' : 'products';
      try {
        const docUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/${FIREBASE_CONFIG.firestoreDatabaseId}/documents/${col}/${encodeURIComponent(baseId)}`;
        const fsRes = await fetch(docUrl);
        if (fsRes.ok) {
          const fsJson = (await fsRes.json()) as {
            fields?: { priceInr?: { integerValue?: string; doubleValue?: number } };
          };
          const rawPrice =
            fsJson.fields?.priceInr?.integerValue !== undefined
              ? Number(fsJson.fields.priceInr.integerValue)
              : fsJson.fields?.priceInr?.doubleValue;
          if (typeof rawPrice === 'number' && Number.isFinite(rawPrice) && rawPrice > 0) {
            authoritativePrice = Math.round(rawPrice);
          }
        }
      } catch {
        // Fallback to numeric bounds validation below if Firestore REST lookup is unreachable
      }
    }

    if (authoritativePrice === null) {
      const clientPrice = Number(item.priceInr);
      if (!Number.isFinite(clientPrice) || clientPrice <= 0 || clientPrice > 50_000_000) {
        throw new Error(`Invalid price for catalog item ${baseId}`);
      }
      authoritativePrice = Math.round(clientPrice);
    }

    resolved.push({
      id,
      productId: baseId,
      variant,
      itemType: seedEntry ? seedEntry.itemType : itemType,
      quantity,
      priceInr: authoritativePrice,
    });
  }
  return resolved;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(UPLOADS_ROOT));

  // Health & Integration Readiness
  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiReady = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    const razorpayReady = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    res.json({
      ok: true,
      geminiConfigured: geminiReady,
      razorpayConfigured: razorpayReady,
    });
  });

  // Coupon Validation Endpoint
  app.post('/api/coupons/validate', rateLimit(60, 60_000), (req: Request, res: Response) => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const subtotalInr = Number(req.body?.subtotalInr);
    if (!Number.isFinite(subtotalInr) || subtotalInr < 0) {
      res.status(400).json({ valid: false, message: 'Valid subtotal in INR is required.' });
      return;
    }
    const result = validateCouponCode(code, Math.round(subtotalInr));
    res.json(result);
  });

  // Authoritative Server Checkout Pricing Calculation
  app.post('/api/checkout/calculate', rateLimit(60, 60_000), async (req: Request, res: Response) => {
    const { items, couponCode, pinCode, deliveryMethod } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Cart items are required to calculate checkout totals.' });
      return;
    }
    try {
      const resolvedItems = await resolveAuthoritativeItems(items);
      if (resolvedItems.length === 0) {
        res.status(400).json({ error: 'No valid cart items provided.' });
        return;
      }
      const breakdown = calculateOrderTotals({
        items: resolvedItems.map((i) => ({
          priceInr: i.priceInr || 0,
          quantity: i.quantity,
          itemType: i.itemType,
        })),
        couponCode: typeof couponCode === 'string' ? couponCode : undefined,
        pinCode: typeof pinCode === 'string' ? pinCode : undefined,
        deliveryMethod: deliveryMethod === 'standard' ? 'standard' : 'white_glove',
      });
      res.json({ items: resolvedItems, ...breakdown });
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to calculate order totals.' });
    }
  });

  // Admin Verification & Secure Image Upload
  app.get('/api/admin/verify', requireAdmin, (req: AuthedAdminRequest, res: Response) => {
    res.json({ authorized: true, uid: req.adminUser?.uid, email: req.adminUser?.email });
  });

  app.post('/api/admin/upload-image', rateLimit(30, 60_000), requireAdmin, (req: Request, res: Response) => {
    const { filename, dataUrl } = req.body ?? {};
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image dataUrl is required.' });
      return;
    }
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) {
      res.status(400).json({ error: 'Unsupported image format. Please upload a PNG, JPG, or WEBP image.' });
      return;
    }
    const declaredType = match[1].toLowerCase();
    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length < 32 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be between 32 bytes and 5 MB.' });
      return;
    }

    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if ((declaredType === 'png' && !isPng) || ((declaredType === 'jpg' || declaredType === 'jpeg') && !isJpg) || (declaredType === 'webp' && !isWebp)) {
      res.status(400).json({ error: 'Uploaded file header does not match declared image type.' });
      return;
    }

    const ext = declaredType === 'png' ? 'png' : declaredType === 'webp' ? 'webp' : 'jpg';
    const rawBase = typeof filename === 'string' ? filename.replace(/\.[^.]+$/, '') : 'product';
    const safeSlug = rawBase.toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'product';
    const storedName = `${safeSlug}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${ext}`;
    const targetPath = path.join(PRODUCT_UPLOADS_DIR, storedName);
    fs.writeFileSync(targetPath, buffer);

    res.json({
      imageUrl: `/uploads/products/${storedName}`,
      sizeBytes: buffer.length,
    });
  });

  // Indian PIN Code Delivery Checker
  app.post('/api/delivery/check-pincode', rateLimit(60, 60_000), (req: Request, res: Response) => {
    const pin = typeof req.body?.pinCode === 'string' ? req.body.pinCode.trim() : '';
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      res.status(400).json({ error: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }

    const firstDigit = pin[0];
    const metroPrefixes = ['11', '40', '56', '60', '50', '70', '41', '38', '12', '20'];
    const isMetro = metroPrefixes.includes(pin.slice(0, 2));

    const zoneMap: Record<string, string> = {
      '1': 'Delhi NCR & North India',
      '2': 'Uttar Pradesh & Uttarakhand',
      '3': 'Rajasthan & Gujarat',
      '4': 'Maharashtra, Goa & Madhya Pradesh',
      '5': 'Karnataka, Telangana & Andhra Pradesh',
      '6': 'Tamil Nadu & Kerala',
      '7': 'West Bengal, Odisha & Northeast',
      '8': 'Bihar & Jharkhand',
      '9': 'Special Logistics Zone',
    };

    res.json({
      serviceable: true,
      pinCode: pin,
      region: zoneMap[firstDigit] || 'Pan-India',
      estimatedDays: isMetro ? '3–5 business days' : '6–9 business days',
      whiteGloveAssembly: isMetro,
      codEligible: true,
      shippingFeeInr: isMetro ? 0 : 999,
      freeShippingThresholdInr: 25000,
    });
  });

  // Guest Contact Inquiry Fallback
  app.post('/api/contact', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const { name, email, phone, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof subject !== 'string' ||
      subject.trim().length < 2 ||
      typeof message !== 'string' ||
      message.trim().length < 5
    ) {
      res.status(400).json({ error: 'Please complete all required inquiry fields.' });
      return;
    }
    const record: GuestInquiry = {
      id: `INQ-${Date.now()}`,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 180),
      phone: typeof phone === 'string' ? phone.trim().slice(0, 20) : undefined,
      subject: subject.trim().slice(0, 160),
      message: message.trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    guestInquiries.push(record);
    res.json({ success: true, inquiryId: record.id });
  });

  // Guest Newsletter Fallback
  app.post('/api/newsletter', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    guestSubscribers.add(email);
    res.json({ success: true, email });
  });

  // AI Room Designer Endpoint (Gemini Interactions API)
  app.post('/api/ai/room-design', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const {
      roomCategory,
      style,
      colourPalette,
      dimensions,
      budget,
      instructions,
      imageBase64,
      imageMimeType,
      generateImage,
    } = req.body ?? {};

    if (typeof roomCategory !== 'string' || typeof style !== 'string') {
      res.status(400).json({ error: 'Room category and interior style are required.' });
      return;
    }

    const promptText = `You are the Principal Architectural Interior Designer at LUXORA INTERIORS (India).
Create a tailored luxury interior design blueprint in JSON format for an Indian home based on these exact parameters:
- Room Category: ${roomCategory}
- Preferred Interior Style: ${style}
- Colour Palette: ${colourPalette || 'Deep Emerald Green, Warm Ivory & Brushed Metallic Gold'}
- Room Dimensions: ${dimensions || 'Standard Indian apartment proportions'}
- Target Budget: ${budget || '₹1,50,000 – ₹3,00,000'}
- Customer Instructions: ${instructions || 'Elegant, cohesive layout maximizing natural light and practical Indian storage.'}

${imageBase64 ? 'Analyze the uploaded room photograph carefully. Explicitly preserve its structural geometry, window placements, door openings, ceiling beam alignment, and spatial orientation in your architecturalPreservationNote and recommendations.' : 'No photo was uploaded; propose an ideal spatial zoning plan for the provided room dimensions.'}

Return realistic Indian Rupee (INR) cost estimates and practical, high-craft materials (e.g. Indian green marble, Burmese teak veneer, brushed brass, Belgian velvet, Jaquar/Kohler fixtures).`;

    try {
      const inputPayload: Array<
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'text'; text: string }
      > = [];

      if (typeof imageBase64 === 'string' && imageBase64.length > 20 && typeof imageMimeType === 'string') {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        inputPayload.push({
          type: 'image',
          mime_type: imageMimeType,
          data: cleanBase64,
        });
      }
      inputPayload.push({ type: 'text', text: promptText });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: inputPayload.length === 1 ? promptText : inputPayload,
        system_instruction:
          'You are a senior luxury interior architect in India at LUXORA INTERIORS. Always provide precise, practical, luxury-grade recommendations in Indian Rupees (INR).',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              conceptSummary: { type: 'string' },
              architecturalPreservationNote: { type: 'string' },
              colourPaletteBreakdown: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    hex: { type: 'string' },
                    application: { type: 'string' },
                  },
                  required: ['name', 'hex', 'application'],
                },
              },
              materials: { type: 'array', items: { type: 'string' } },
              furnitureRecommendations: { type: 'array', items: { type: 'string' } },
              lightingSuggestions: { type: 'string' },
              estimatedCostInr: { type: 'number' },
              recommendedCategories: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'title',
              'conceptSummary',
              'architecturalPreservationNote',
              'colourPaletteBreakdown',
              'materials',
              'furnitureRecommendations',
              'lightingSuggestions',
              'estimatedCostInr',
              'recommendedCategories',
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const concept = JSON.parse(rawJson);

      let generatedImageDataUrl: string | null = null;
      let imageGenerationStatus: 'generated' | 'text_concept_only' = 'text_concept_only';
      let imageNotice =
        'Structured architectural design concept generated by LUXORA AI. Enable a billing-enabled Gemini API key to render photographic room previews.';

      if (generateImage === true) {
        try {
          const imagePrompt = `Photorealistic architectural interior redesign of a ${roomCategory} in ${style} style with ${colourPalette || 'emerald green, dark wood, and brushed metallic gold'} palette. ${instructions || ''}. ${imageBase64 ? 'Strictly preserve the exact room perspective, windows, ceiling height, and architectural layout from the reference photo.' : ''} Warm architectural lighting, Indian luxury residence, Architectural Digest editorial photography.`;

          const imageInput =
            typeof imageBase64 === 'string' && imageBase64.length > 20 && typeof imageMimeType === 'string'
              ? [
                  {
                    type: 'image' as const,
                    mime_type: imageMimeType,
                    data: imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64,
                  },
                  { type: 'text' as const, text: imagePrompt },
                ]
              : imagePrompt;

          const imgInteraction = await ai.interactions.create({
            model: 'gemini-3.1-flash-lite-image',
            input: imageInput,
            response_format: { type: 'image' },
            store: false,
          });

          const img = imgInteraction.output_image;
          if (img?.data) {
            const mime = img.mime_type || 'image/png';
            generatedImageDataUrl = `data:${mime};base64,${img.data}`;
            imageGenerationStatus = 'generated';
            imageNotice = 'Photorealistic room redesign generated while preserving spatial geometry.';
          }
        } catch (imgErr: unknown) {
          const msg = imgErr instanceof Error ? imgErr.message : String(imgErr);
          imageGenerationStatus = 'text_concept_only';
          imageNotice =
            msg.includes('403') || msg.includes('429') || msg.includes('quota') || msg.includes('paid')
              ? 'Photographic AI image generation requires a billing-enabled Gemini API key in Settings > Secrets. Displaying your complete structured architectural concept below.'
              : 'Photographic image rendering is currently unavailable for this key tier. Displaying your complete structured architectural concept below.';
        }
      }

      res.json({
        concept,
        generatedImageDataUrl,
        imageGenerationStatus,
        imageNotice,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate room design concept.';
      res.status(500).json({ error: message });
    }
  });

  // LUXORA AI DESIGN EXPERT Chatbot Endpoint
  app.post('/api/ai/chat', rateLimit(30, 60_000), async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { messages, catalogSummary } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Conversation messages are required.' });
      return;
    }

    const recentMessages: ChatMessageInput[] = messages
      .slice(-10)
      .filter(
        (m: unknown): m is ChatMessageInput =>
          typeof m === 'object' &&
          m !== null &&
          ('role' in m && (m.role === 'user' || m.role === 'assistant')) &&
          ('text' in m && typeof m.text === 'string')
      );

    if (recentMessages.length === 0) {
      res.status(400).json({ error: 'Valid message history is required.' });
      return;
    }

    const transcript = recentMessages
      .map((m) => `${m.role === 'user' ? 'Customer' : 'LUXORA Expert'}: ${m.text}`)
      .join('\n');

    const catalogText =
      typeof catalogSummary === 'string' && catalogSummary.length > 0
        ? catalogSummary.slice(0, 6000)
        : 'Use LUXORA INTERIORS curated designs and furniture catalog.';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Available LUXORA Catalog Reference:\n${catalogText}\n\nConversation:\n${transcript}\n\nRespond to the Customer's latest message with helpful, luxury-grade Indian interior design advice and cite matching design IDs and product IDs ONLY from the Available LUXORA Catalog Reference above.`,
        system_instruction:
          'You are the LUXORA AI Design Expert for LUXORA INTERIORS in India. Be warm, concise, sophisticated, and practical with Indian BHK sizes, INR budgets, Vastu/natural light considerations, and real catalog recommendations.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              recommendedDesignIds: { type: 'array', items: { type: 'string' } },
              recommendedProductIds: { type: 'array', items: { type: 'string' } },
              followUpPrompts: { type: 'array', items: { type: 'string' } },
            },
            required: ['reply', 'recommendedDesignIds', 'recommendedProductIds', 'followUpPrompts'],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach LUXORA AI Design Expert.';
      res.status(500).json({ error: message });
    }
  });

  // Razorpay Order Creation (Server-Authoritative Amount)
  app.post('/api/payments/create-order', rateLimit(20, 60_000), async (req: Request, res: Response) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    const { amountInr, receipt, items, couponCode, pinCode, deliveryMethod } = req.body ?? {};

    let authoritativeAmountInr: number | null = null;
    if (Array.isArray(items) && items.length > 0) {
      try {
        const resolved = await resolveAuthoritativeItems(items);
        if (resolved.length > 0) {
          const breakdown = calculateOrderTotals({
            items: resolved.map((i) => ({
              priceInr: i.priceInr || 0,
              quantity: i.quantity,
              itemType: i.itemType,
            })),
            couponCode: typeof couponCode === 'string' ? couponCode : undefined,
            pinCode: typeof pinCode === 'string' ? pinCode : undefined,
            deliveryMethod: deliveryMethod === 'standard' ? 'standard' : 'white_glove',
          });
          authoritativeAmountInr = breakdown.totalInr;
        }
      } catch (err: unknown) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid cart items.' });
        return;
      }
    }

    if (authoritativeAmountInr === null) {
      if (typeof amountInr !== 'number' || !Number.isFinite(amountInr) || amountInr <= 0) {
        res.status(400).json({ error: 'Valid payment amount in INR or cart items are required.' });
        return;
      }
      authoritativeAmountInr = Math.round(amountInr);
    }

    if (!keyId || !keySecret) {
      res.json({
        configured: false,
        serverTotalInr: authoritativeAmountInr,
        message:
          'Razorpay Test Mode credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured yet. Add them in Settings > Secrets to enable live Razorpay Test Checkout, or use Cash on Delivery.',
      });
      return;
    }

    try {
      const amountPaise = Math.round(authoritativeAmountInr * 100);
      const safeReceipt = typeof receipt === 'string' ? receipt.slice(0, 40) : `LUX_${Date.now()}`;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: safeReceipt,
        }),
      });

      const rzpData = (await rzpRes.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };
      if (!rzpRes.ok || !rzpData.id) {
        res.status(502).json({
          configured: true,
          error: rzpData.error?.description || 'Failed to create Razorpay order.',
        });
        return;
      }

      pendingRazorpayOrders.set(rzpData.id, {
        amountPaise: rzpData.amount || amountPaise,
        receipt: safeReceipt,
        createdAt: Date.now(),
      });

      res.json({
        configured: true,
        keyId,
        razorpayOrderId: rzpData.id,
        amountPaise: rzpData.amount,
        currency: rzpData.currency || 'INR',
        serverTotalInr: authoritativeAmountInr,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Razorpay connection error.';
      res.status(500).json({ error: message });
    }
  });

  // Razorpay Payment Signature Verification with Duplicate Idempotency Protection
  app.post('/api/payments/verify', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      res.status(400).json({ verified: false, error: 'Razorpay secret is not configured.' });
      return;
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
    if (
      typeof razorpay_order_id !== 'string' ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== 'string' ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_signature.trim()
    ) {
      res.status(400).json({ verified: false, error: 'Incomplete Razorpay verification payload.' });
      return;
    }

    if (verifiedPaymentIds.has(razorpay_payment_id)) {
      res.status(409).json({
        verified: false,
        duplicate: true,
        error: 'This payment has already been verified and processed.',
      });
      return;
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(razorpay_signature, 'utf8');

    const isValid =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isValid) {
      res.status(400).json({ verified: false, error: 'Invalid Razorpay payment signature.' });
      return;
    }

    verifiedPaymentIds.add(razorpay_payment_id);
    pendingRazorpayOrders.delete(razorpay_order_id);

    res.json({
      verified: true,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
  });

  // Vite Dev Middleware or Static Production Build
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUXORA INTERIORS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LUXORA INTERIORS server:', err);
  process.exit(1);
});
