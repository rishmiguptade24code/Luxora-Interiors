import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { isValidIndianMobile } from '../lib/format';

export function ContactPage() {
  const { user, profile } = useAuth();
  const { addToast } = useCart();

  const [name, setName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [phone, setPhone] = useState(profile?.mobile || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      addToast('Please enter your full name.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }
    if (phone.trim() && !isValidIndianMobile(phone)) {
      addToast('Please enter a valid 10-digit Indian mobile number or leave blank.', 'error');
      return;
    }
    if (subject.trim().length < 2 || message.trim().length < 5) {
      addToast('Please provide a subject and detailed inquiry message.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (user) {
        const msgId = `msg_${user.uid}_${Date.now()}`;
        await setDoc(doc(db, 'contact_messages', msgId), {
          userId: user.uid,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim().slice(0, 1900),
          status: 'new',
          createdAt: serverTimestamp(),
        });
      } else {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            subject: subject.trim(),
            message: message.trim().slice(0, 1900),
          }),
        });
        if (!res.ok) {
          throw new Error('Could not send inquiry');
        }
      }
      setSubmitted(true);
      setSubject('');
      setMessage('');
      addToast('Your inquiry has been received by the LUXORA concierge desk.', 'success');
    } catch (err) {
      if (user) {
        handleFirestoreError(err, OperationType.CREATE, 'contact_messages');
      } else {
        addToast('Unable to send message right now. Please try again.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 space-y-10">
        <div className="border-b border-[#C99A42]/20 pb-8 max-w-2xl space-y-2">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Concierge Desk</p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
            Contact LUXORA INTERIORS
          </h1>
          <p className="text-sm text-[#BDB8AA]">
            Reach our Mumbai flagship studio or regional design desks for custom commissions, bulk residential orders, or press inquiries.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Contact Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#E8C77E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif-display text-xl text-[#F3EBDD]">Mumbai Flagship Studio</h2>
                  <p className="text-xs text-[#BDB8AA] mt-1 leading-relaxed">
                    Level 3, Heritage Courtyard, Kala Ghoda, Fort, Mumbai 400001, Maharashtra, India
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#E8C77E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif-display text-xl text-[#F3EBDD]">Client Concierge</h2>
                  <p className="text-xs font-mono-tabular text-[#E8C77E] mt-1">+91 22 4890 7700</p>
                  <p className="text-[11px] text-[#BDB8AA]">Mon – Sun · 10:00 AM to 8:00 PM IST</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#E8C77E] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif-display text-xl text-[#F3EBDD]">Studio Email</h2>
                  <p className="text-xs text-[#E8C77E] mt-1">studio@luxorainteriors.in</p>
                  <p className="text-[11px] text-[#BDB8AA]">Typical response within 4 business hours</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-lg border border-[#C99A42]/20 bg-[#050705] space-y-2">
              <h3 className="font-serif-display text-xl text-[#E8C77E]">Trade &amp; Architectural Partners</h3>
              <p className="text-xs text-[#BDB8AA] leading-relaxed">
                Developers, hospitality curators, and independent architects across India can request dedicated material sample boxes and bespoke manufacturing quotes via this form.
              </p>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7 rounded-lg border border-[#C99A42]/30 bg-[#0A1710] p-6 sm:p-8">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#E8C77E] mx-auto" />
                <h2 className="font-serif-display text-3xl text-[#F3EBDD]">Message Received</h2>
                <p className="text-sm text-[#BDB8AA] max-w-md mx-auto">
                  Thank you for writing to LUXORA INTERIORS. A design studio advisor will respond to{' '}
                  <span className="text-[#E8C77E]">{email}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-serif-display text-2xl text-[#E8C77E]">Send a Direct Inquiry</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#BDB8AA] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Mehta"
                      className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BDB8AA] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@example.in"
                      className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BDB8AA] mb-1">Indian Mobile Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 12345"
                      className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BDB8AA] mb-1">Subject *</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Custom 4 BHK Residence / Bespoke Dining Order"
                      className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#BDB8AA] mb-1">Your Message *</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your city, timeline, room scope, or specific product inquiries..."
                    className="w-full bg-[#050705] border border-[#C99A42]/30 rounded px-3.5 py-2.5 text-sm text-[#F3EBDD]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold-gradient px-7 py-3 rounded text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
