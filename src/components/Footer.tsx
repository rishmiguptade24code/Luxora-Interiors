import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { LuxoraMonogram } from './LuxoraMonogram';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Footer() {
  const { user } = useAuth();
  const { addToast } = useCart();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (user) {
        const subId = `sub_${user.uid}_${Date.now()}`;
        await setDoc(doc(db, 'newsletter_subscribers', subId), {
          email: clean,
          createdAt: serverTimestamp(),
        });
      } else {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: clean }),
        });
        if (!res.ok) throw new Error('Subscription failed');
      }
      setEmail('');
      addToast('Subscribed to LUXORA Atelier Journal & Seasonal Releases.', 'success');
    } catch {
      addToast('Could not complete subscription right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#050705] border-t border-[#C99A42]/25 text-[#BDB8AA]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#C99A42]/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <LuxoraMonogram size={42} />
              <div>
                <p className="font-serif-display text-2xl tracking-[0.14em] text-[#E8C77E]">LUXORA INTERIORS</p>
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#BDB8AA]">
                  Bespoke Indian Residences &amp; Atelier Furniture
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#BDB8AA]/90 max-w-sm">
              Where architectural interior design meets personalized room customization and heirloom-grade furniture crafted for modern Indian homes.
            </p>
            <div className="text-xs space-y-1 text-[#BDB8AA]/80">
              <p>Flagship Studio: Kala Ghoda, Fort, Mumbai 400001</p>
              <p>Design Studios: Bengaluru · New Delhi · Hyderabad</p>
              <p>Concierge: +91 22 4890 7700 · studio@luxorainteriors.in</p>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-serif-display text-lg text-[#E8C77E]">Explore</h3>
            <ul className="space-y-2">
              <li><Link to="/designs" className="hover:text-[#F3EBDD] transition-colors">Interior Gallery</Link></li>
              <li><Link to="/design-your-home" className="hover:text-[#F3EBDD] transition-colors">Design Your Home</Link></li>
              <li><Link to="/ai-designer" className="hover:text-[#F3EBDD] transition-colors">AI Room Designer</Link></li>
              <li><Link to="/packages" className="hover:text-[#F3EBDD] transition-colors">Design Packages</Link></li>
              <li><Link to="/services" className="hover:text-[#F3EBDD] transition-colors">Book Consultation</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-serif-display text-lg text-[#E8C77E]">Shop Atelier</h3>
            <ul className="space-y-2">
              <li><Link to="/shop?category=Living+Room" className="hover:text-[#F3EBDD] transition-colors">Living Room</Link></li>
              <li><Link to="/shop?category=Bedroom" className="hover:text-[#F3EBDD] transition-colors">Bedroom &amp; Wardrobes</Link></li>
              <li><Link to="/shop?category=Kitchen" className="hover:text-[#F3EBDD] transition-colors">Modular Kitchens</Link></li>
              <li><Link to="/shop?category=Lighting" className="hover:text-[#F3EBDD] transition-colors">Brass Lighting</Link></li>
              <li><Link to="/shop?category=Home+Decor" className="hover:text-[#F3EBDD] transition-colors">Home Decor &amp; Rugs</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif-display text-lg text-[#E8C77E]">The Atelier Dispatch</h3>
            <p className="text-sm text-[#BDB8AA]/90">
              Receive private invitations to seasonal furniture drops, Indian architectural case studies, and design studio consultations.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-[#0A1710] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD] placeholder:text-[#BDB8AA]/50 focus:outline-none focus:border-[#E8C77E]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold-gradient px-5 py-2.5 rounded text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0"
              >
                {submitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#BDB8AA]/80">
              <Link to="/about" className="hover:text-[#E8C77E]">About LUXORA</Link>
              <Link to="/contact" className="hover:text-[#E8C77E]">Contact</Link>
              <Link to="/policy/privacy" className="hover:text-[#E8C77E]">Privacy Policy</Link>
              <Link to="/policy/terms" className="hover:text-[#E8C77E]">Terms &amp; Conditions</Link>
              <Link to="/policy/returns" className="hover:text-[#E8C77E]">Return Policy</Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#BDB8AA]/70">
          <p>© {new Date().getFullYear()} LUXORA INTERIORS India Pvt. Ltd. All rights reserved.</p>
          <p>Prices shown in Indian Rupees (INR ₹) · Pan-India Delivery &amp; Studio Consultations</p>
        </div>
      </div>
    </footer>
  );
}
