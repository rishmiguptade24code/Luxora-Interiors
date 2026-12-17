import { Link } from 'react-router-dom';
import { Award, Compass, Layers, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { IMG_EMERALD_KITCHEN, IMG_HERO_LIVING, IMG_MOODBOARD, IMG_ROYAL_BEDROOM } from '../data/catalogSeed';

const STUDIOS = [
  {
    city: 'Mumbai Flagship Atelier',
    address: 'Level 3, Heritage Courtyard, Kala Ghoda, Fort, Mumbai 400001',
    hours: 'Tue – Sun · 10:30 AM to 7:30 PM IST',
    phone: '+91 22 4890 7700',
  },
  {
    city: 'Bengaluru Design Gallery',
    address: '100 Feet Road, Indiranagar, Bengaluru 560038',
    hours: 'Tue – Sun · 10:30 AM to 7:30 PM IST',
    phone: '+91 80 4120 9900',
  },
  {
    city: 'New Delhi Experience Studio',
    address: 'Mehrauli Design District, Ambawatta One, New Delhi 110030',
    hours: 'Tue – Sun · 11:00 AM to 7:30 PM IST',
    phone: '+91 11 4608 3200',
  },
  {
    city: 'Hyderabad Material Library',
    address: 'Road No. 36, Jubilee Hills, Hyderabad 500033',
    hours: 'Tue – Sun · 10:30 AM to 7:30 PM IST',
    phone: '+91 40 4852 1400',
  },
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD]">
      {/* Hero Banner */}
      <section className="relative border-b border-[#C99A42]/25 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs tracking-[0.26em] uppercase text-[#C99A42]">
              The House of LUXORA
            </p>
            <h1 className="font-serif-display text-4xl sm:text-6xl leading-[1.06] text-[#F3EBDD]">
              Architectural Interiors &amp; Heirloom Craftsmanship for Modern India
            </h1>
            <p className="text-base text-[#BDB8AA] leading-relaxed">
              Founded in Mumbai, LUXORA INTERIORS bridges the distance between high-architecture interior design studios and bespoke furniture ateliers. Whether designing a 2 BHK city sanctuary in Bengaluru or an expansive coastal villa in Alibaug, every material sample, lighting elevation, and custom sofa is tailored to your room proportions.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/design-your-home"
                className="btn-gold-gradient px-6 py-3 rounded text-xs font-semibold uppercase tracking-wider"
              >
                Start Home Customization
              </Link>
              <Link
                to="/services"
                className="px-6 py-3 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase tracking-wider text-[#E8C77E] hover:bg-[#10251A]"
              >
                Book a Studio Visit
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] rounded-lg overflow-hidden border border-[#C99A42]/30">
              <img
                src={IMG_HERO_LIVING}
                alt="LUXORA Signature Emerald Living Room"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-4">
              <div className="aspect-square rounded-lg overflow-hidden border border-[#C99A42]/30">
                <img
                  src={IMG_MOODBOARD}
                  alt="LUXORA Brass, Marble & Emerald Material Palette"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-1">
                <p className="font-serif-display text-3xl text-[#E8C77E] font-mono-tabular">1,450+</p>
                <p className="text-xs text-[#BDB8AA]">
                  Indian apartments, duplexes &amp; villas elevated across 18 cities.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Philosophy &amp; Rigour</p>
          <h2 className="font-serif-display text-3xl sm:text-5xl text-[#F3EBDD]">
            Four Standards Behind Every Square Foot
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Compass,
              title: 'Dimension-First Precision',
              body: 'Every room concept begins with measured wall lengths, window orientations, circulation clearance, and structural columns.',
            },
            {
              icon: Layers,
              title: 'Authentic Material Library',
              body: 'Kiln-dried Burma teak, seasoned Sheesham, honed Indian & Italian marble, Belgian velvet, and hand-patinated solid brass.',
            },
            {
              icon: Sparkles,
              title: 'AI + Architect Harmony',
              body: 'Use our Gemini-powered Room Designer to explore instant visual directions before refining every joinery detail with a senior architect.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent INR Pricing',
              body: 'Clearly separated design consultation packages and physical atelier furniture pricing with pan-India white-glove delivery.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3"
              >
                <div className="w-10 h-10 rounded-full border border-[#C99A42]/40 bg-[#10251A] flex items-center justify-center text-[#E8C77E]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif-display text-2xl text-[#F3EBDD]">{item.title}</h3>
                <p className="text-xs text-[#BDB8AA] leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Studio Craft Showcase */}
      <section className="bg-[#050705] border-y border-[#C99A42]/20 py-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <img
              src={IMG_ROYAL_BEDROOM}
              alt="Royal Luxury Suite"
              referrerPolicy="no-referrer"
              className="rounded-lg border border-[#C99A42]/25 aspect-[4/3] object-cover w-full"
            />
            <img
              src={IMG_EMERALD_KITCHEN}
              alt="Modular Emerald Kitchen"
              referrerPolicy="no-referrer"
              className="rounded-lg border border-[#C99A42]/25 aspect-[4/3] object-cover w-full mt-6"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C99A42]">
              <Award className="w-4 h-4" />
              <span>Warranty &amp; Craft Guarantee</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD]">
              Built to Climate-Test Through Indian Summers &amp; Monsoons
            </h2>
            <p className="text-sm text-[#BDB8AA] leading-relaxed">
              Our cabinetry uses BWR-grade marine plywood cores, moisture-sealed edge banding, and soft-close German hardware rated for 80,000 cycles. Every upholstered sofa and solid-wood table arrives with up to a 5-year structural warranty.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#C99A42]/20">
              <div>
                <p className="font-serif-display text-2xl text-[#E8C77E] font-mono-tabular">10 Yr</p>
                <p className="text-[11px] text-[#BDB8AA]">Modular Hardware Warranty</p>
              </div>
              <div>
                <p className="font-serif-display text-2xl text-[#E8C77E] font-mono-tabular">5 Yr</p>
                <p className="text-[11px] text-[#BDB8AA]">Solid Wood &amp; Joinery</p>
              </div>
              <div>
                <p className="font-serif-display text-2xl text-[#E8C77E] font-mono-tabular">28+ Cities</p>
                <p className="text-[11px] text-[#BDB8AA]">White-Glove Installation</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience Studios */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Visit Us</p>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD]">
              LUXORA Experience Studios Across India
            </h2>
          </div>
          <Link to="/contact" className="text-xs text-[#E8C77E] hover:underline">
            Write to Our Studio Concierge →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STUDIOS.map((st) => (
            <div
              key={st.city}
              className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3"
            >
              <div className="flex items-start gap-2 text-[#E8C77E]">
                <MapPin className="w-4 h-4 mt-1 shrink-0" />
                <h3 className="font-serif-display text-xl">{st.city}</h3>
              </div>
              <p className="text-xs text-[#BDB8AA] leading-relaxed">{st.address}</p>
              <div className="pt-2 border-t border-[#C99A42]/15 text-[11px] text-[#BDB8AA]/80 space-y-1">
                <p>{st.hours}</p>
                <p className="font-mono-tabular text-[#E8C77E]">{st.phone}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
