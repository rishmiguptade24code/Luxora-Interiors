import { Link, useParams } from 'react-router-dom';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you create a LUXORA INTERIORS account, submit a home customization brief, upload a room photograph to the AI Room Designer, or place an order, we collect your name, email address, Indian mobile number, delivery address with 6-digit PIN code, and project specifications.',
      },
      {
        heading: '2. How We Use Your Data',
        body: 'Your home dimensions, style preferences, and project briefs are used solely to generate architectural interior recommendations, prepare 3D/2D design package deliverables, process Razorpay or Cash on Delivery orders, and schedule studio consultations.',
      },
      {
        heading: '3. Data Protection & Access Control',
        body: 'Client records are stored securely with strict per-user access controls. Personal addresses, payment references, and private home profiles are accessible only to you and authorized LUXORA studio administrators.',
      },
      {
        heading: '4. Your Rights',
        body: 'You may update your contact details, edit saved home profiles, or remove saved addresses directly from your Customer Dashboard at any time, or contact studio@luxorainteriors.in for account assistance.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Design Packages vs Physical Furniture',
        body: 'LUXORA Design Packages (Basic, Individual Room, Premium, Luxury, Complete Home, and Custom) cover digital architectural deliverables—2D layouts, 3D visual renders, material boards, lighting plans, and curated shopping lists. Physical furniture, lighting fixtures, and site carpentry are billed separately.',
      },
      {
        heading: '2. Pricing & Indian Currency (INR ₹)',
        body: 'All prices across LUXORA INTERIORS are displayed in Indian Rupees (INR) inclusive of applicable studio handling. White-glove delivery is complimentary across eligible Indian PIN codes on physical furniture orders of ₹25,000 or more.',
      },
      {
        heading: '3. AI Room Designer Concepts',
        body: 'AI-generated room analyses and concept visuals serve as inspirational design guidance. Structural wall modifications, electrical routing, and plumbing changes should always be validated by a certified LUXORA architect prior to execution.',
      },
      {
        heading: '4. Payments & Order Confirmation',
        body: 'Online payments are processed via Razorpay (Test/Live gateway depending on studio configuration). Cash on Delivery is available strictly for eligible physical furniture orders across serviceable Indian PIN codes and is not applicable to digital design packages.',
      },
    ],
  },
  returns: {
    title: 'Shipping, Returns & Warranty Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Pan-India White-Glove Delivery',
        body: 'Ready-to-ship decor and lighting ship within 3–5 business days. Bespoke velvet upholstery and solid timber furniture ship within 10–21 business days depending on your PIN code.',
      },
      {
        heading: '2. Inspection & 14-Day Return Window',
        body: 'All standard physical furniture and lighting pieces are eligible for return or replacement within 14 days of delivery if found damaged in transit or inconsistent with order specifications. Please retain original packaging during unboxing inspection.',
      },
      {
        heading: '3. Bespoke & Digital Design Deliverables',
        body: 'Custom-upholstered orders crafted to bespoke dimensions and Design Packages once initial concept drawings have been delivered are non-returnable, though our studio includes scheduled revision rounds per package tier.',
      },
      {
        heading: '4. Craftsmanship Warranty',
        body: 'Solid Burma teak and Sheesham furniture carries a 5-year structural warranty against joinery defects; modular kitchen hardware carries up to a 10-year manufacturer warranty.',
      },
    ],
  },
} as const;

export function PolicyPage() {
  const { type } = useParams<{ type: string }>();
  const key = type === 'terms' || type === 'returns' ? type : 'privacy';
  const policy = POLICIES[key];

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-14">
      <div className="max-w-4xl mx-auto px-6 space-y-10">
        <div className="border-b border-[#C99A42]/20 pb-6 space-y-2">
          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/policy/privacy" className={key === 'privacy' ? 'text-[#E8C77E] font-semibold' : 'text-[#BDB8AA] hover:text-[#E8C77E]'}>
              Privacy Policy
            </Link>
            <span className="text-[#C99A42]/40">·</span>
            <Link to="/policy/terms" className={key === 'terms' ? 'text-[#E8C77E] font-semibold' : 'text-[#BDB8AA] hover:text-[#E8C77E]'}>
              Terms &amp; Conditions
            </Link>
            <span className="text-[#C99A42]/40">·</span>
            <Link to="/policy/returns" className={key === 'returns' ? 'text-[#E8C77E] font-semibold' : 'text-[#BDB8AA] hover:text-[#E8C77E]'}>
              Return &amp; Warranty Policy
            </Link>
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] pt-2">
            {policy.title}
          </h1>
          <p className="text-xs text-[#BDB8AA]">{policy.updated} · LUXORA INTERIORS India Pvt. Ltd.</p>
        </div>

        <div className="space-y-6">
          {policy.sections.map((sec) => (
            <div key={sec.heading} className="p-6 rounded-lg border border-[#C99A42]/20 bg-[#0A1710] space-y-2">
              <h2 className="font-serif-display text-2xl text-[#E8C77E]">{sec.heading}</h2>
              <p className="text-sm text-[#BDB8AA] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
