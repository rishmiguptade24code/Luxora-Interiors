import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { CreditCard, Info, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatInr,
  generateReferenceCode,
  isValidIndianMobile,
  isValidIndianPinCode,
} from '../lib/format';
import { calculateOrderTotals, extractCatalogBaseId } from '../lib/pricing';
import type { UserAddress } from '../types/luxora';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, profile, openAuthModal } = useAuth();
  const { products, packages } = useCatalog();
  const {
    items,
    couponCode,
    applyCoupon,
    removeCoupon,
    clearCart,
    addToast,
  } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [customerName, setCustomerName] = useState(profile?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.mobile || '');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'white_glove'>('white_glove');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [couponInput, setCouponInput] = useState(couponCode);

  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const localBreakdown = calculateOrderTotals({
    items,
    couponCode,
    pinCode,
    deliveryMethod,
  });

  const [serverBreakdown, setServerBreakdown] = useState(localBreakdown);

  const hasPhysical = items.some((i) => i.itemType === 'product');
  const hasPackages = items.some((i) => i.itemType === 'package');
  const codEligible = hasPhysical && !hasPackages;

  useEffect(() => {
    setCouponInput(couponCode);
  }, [couponCode]);

  useEffect(() => {
    setServerBreakdown(
      calculateOrderTotals({
        items,
        couponCode,
        pinCode,
        deliveryMethod,
      })
    );
    if (items.length === 0) return;
    fetch('/api/checkout/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, couponCode, pinCode, deliveryMethod }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.totalInr === 'number') {
          setServerBreakdown(data);
        }
      })
      .catch(() => {});
  }, [items, couponCode, pinCode, deliveryMethod]);

  useEffect(() => {
    if (profile) {
      if (!customerName) setCustomerName(profile.fullName);
      if (!customerEmail) setCustomerEmail(profile.email);
      if (!customerPhone && profile.mobile) setCustomerPhone(profile.mobile);
    }
  }, [profile, customerName, customerEmail, customerPhone]);

  useEffect(() => {
    if (!codEligible && paymentMethod === 'cod') {
      setPaymentMethod('razorpay');
    }
  }, [codEligible, paymentMethod]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setRazorpayConfigured(Boolean(d.razorpayConfigured)))
      .catch(() => setRazorpayConfigured(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    getDocs(query(collection(db, 'users', user.uid, 'addresses'), limit(10)))
      .then((snap) => {
        const list: UserAddress[] = [];
        snap.forEach((d) => list.push({ ...(d.data() as UserAddress), id: d.id }));
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def && !addressLine) {
          setAddressLine(def.line1);
          setCity(def.city);
          setStateName(def.state);
          setPinCode(def.pinCode);
          setCustomerName(def.recipientName);
          setCustomerPhone(def.phone);
        }
      })
      .catch(() => {});
  }, [user, addressLine]);

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-serif-display text-4xl">Your Bag Is Empty</h1>
        <p className="text-sm text-[#BDB8AA]">Add furniture, lighting, or a design package to proceed to checkout.</p>
        <div className="flex gap-3">
          <Link to="/shop" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
            Shop Collection
          </Link>
          <Link to="/packages" className="px-6 py-2.5 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] uppercase">
            View Packages
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addToast('Please sign in to place your order and track delivery.', 'info');
      openAuthModal('login');
      return;
    }
    if (!isValidIndianMobile(customerPhone)) {
      addToast('Please enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    if (!isValidIndianPinCode(pinCode)) {
      addToast('Please enter a valid 6-digit Indian PIN code.', 'error');
      return;
    }

    // Validate live stock & availability against catalog before creating order
    for (const item of items) {
      const baseId = extractCatalogBaseId(item);
      if (item.itemType === 'product') {
        const prod = products.find((p) => p.id === baseId);
        if (!prod) {
          addToast(`"${item.title}" is no longer available in catalog.`, 'error');
          return;
        }
        if (prod.stock < item.quantity) {
          addToast(
            prod.stock <= 0
              ? `"${prod.name}" is currently out of stock.`
              : `Only ${prod.stock} units available for "${prod.name}".`,
            'error'
          );
          return;
        }
      } else {
        const pkg = packages.find((p) => p.id === baseId);
        if (!pkg || !pkg.available) {
          addToast(`Design package "${item.title}" is currently paused.`, 'error');
          return;
        }
      }
    }

    setPlacingOrder(true);
    const orderId = `ord_${user.uid}_${Date.now()}`;
    const orderRef = generateReferenceCode('LUX-ORD');
    const deliveryLabel =
      deliveryMethod === 'white_glove' ? 'White-Glove Assembly' : 'Standard Insured Dispatch';
    const fullAddress = `${addressLine.trim()}, ${city.trim()}, ${stateName.trim()} - ${pinCode.trim()} (${deliveryLabel})`;

    try {
      // Authoritative server checkout total recalculation
      let calc = serverBreakdown;
      try {
        const calcRes = await fetch('/api/checkout/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items, couponCode, pinCode, deliveryMethod }),
        });
        if (calcRes.ok) {
          calc = await calcRes.json();
        }
      } catch {
        // Fallback to local calculation already verified identically
      }

      const appliedCoupon = calc.couponResult?.valid ? calc.couponResult.code : '';

      // Save initial order record in Firestore
      await setDoc(doc(db, 'orders', orderId), {
        userId: user.uid,
        orderRef,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: fullAddress,
        pinCode: pinCode.trim(),
        orderType: calc.orderType,
        items: items.slice(0, 30),
        subtotalInr: calc.subtotalInr,
        discountInr: calc.discountInr,
        couponCode: appliedCoupon,
        taxInr: calc.taxInr,
        deliveryInr: calc.deliveryInr,
        totalInr: calc.totalInr,
        deliveryMethod: deliveryLabel,
        estimatedDelivery: calc.estimatedDelivery,
        paymentMethod,
        paymentStatus: 'pending',
        orderStatus: 'placed',
        razorpayOrderId: '',
        razorpayPaymentId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (paymentMethod === 'cod') {
        await setDoc(doc(db, 'payments', `pay_${orderId}`), {
          userId: user.uid,
          orderId,
          orderRef,
          method: 'cod',
          amountInr: calc.totalInr,
          status: 'pending',
          createdAt: serverTimestamp(),
        });
        await clearCart();
        addToast('Cash on Delivery order placed successfully.', 'success');
        navigate(`/order-confirmation/${orderId}`);
        return;
      }

      // Razorpay Order Creation
      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          couponCode: appliedCoupon,
          pinCode,
          deliveryMethod,
          amountInr: calc.totalInr,
          receipt: orderRef,
        }),
      });
      const rzpOrder = await createRes.json();

      if (!rzpOrder.configured) {
        await setDoc(doc(db, 'payments', `pay_${orderId}`), {
          userId: user.uid,
          orderId,
          orderRef,
          method: 'razorpay',
          amountInr: calc.totalInr,
          status: 'pending',
          createdAt: serverTimestamp(),
        });
        await clearCart();
        addToast('Order recorded as Pending Payment (Razorpay keys not configured).', 'info');
        navigate(`/order-confirmation/${orderId}`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout SDK.');
      }

      const rzp = new window.Razorpay({
        key: rzpOrder.keyId,
        amount: rzpOrder.amountPaise,
        currency: 'INR',
        name: 'LUXORA INTERIORS',
        description: `Order ${orderRef}`,
        order_id: rzpOrder.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#C99A42' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            await updateDoc(doc(db, 'orders', orderId), {
              paymentStatus: 'paid',
              orderStatus: 'confirmed',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'payments', `pay_${orderId}`), {
              userId: user.uid,
              orderId,
              orderRef,
              method: 'razorpay',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              amountInr: calc.totalInr,
              status: 'verified',
              createdAt: serverTimestamp(),
            });
            await clearCart();
            addToast('Payment verified and order confirmed!', 'success');
            navigate(`/order-confirmation/${orderId}`);
          } else {
            await updateDoc(doc(db, 'orders', orderId), {
              paymentStatus: 'failed',
              updatedAt: serverTimestamp(),
            });
            addToast(verifyData.error || 'Payment verification failed.', 'error');
          }
          setPlacingOrder(false);
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
            addToast('Payment window closed. Your order remains Pending in My Orders.', 'info');
          },
        },
      });

      rzp.on('payment.failed', async () => {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            paymentStatus: 'failed',
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'payments', `pay_${orderId}`), {
            userId: user.uid,
            orderId,
            orderRef,
            method: 'razorpay',
            amountInr: calc.totalInr,
            status: 'failed',
            createdAt: serverTimestamp(),
          });
        } catch {
          // ignore secondary logging failure
        }
        setPlacingOrder(false);
        addToast('Online payment failed. Please retry from My Orders or choose Cash on Delivery.', 'error');
      });

      rzp.open();
    } catch (err) {
      setPlacingOrder(false);
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="border-b border-[#C99A42]/20 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-[#C99A42]">Secure Indian Checkout</p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD] mt-1">
              Complete Your Order
            </h1>
          </div>
          <Link to="/cart" className="text-xs text-[#E8C77E] hover:underline">
            ← Edit Bag in Full Cart
          </Link>
        </div>

        <form onSubmit={handleCheckoutSubmit} className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Columns */}
          <div className="lg:col-span-7 space-y-6">
            {savedAddresses.length > 0 && (
              <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#C99A42]">Saved Addresses</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCustomerName(addr.recipientName);
                        setCustomerPhone(addr.phone);
                        setAddressLine(addr.line1);
                        setCity(addr.city);
                        setStateName(addr.state);
                        setPinCode(addr.pinCode);
                      }}
                      className="p-3 rounded border border-[#C99A42]/30 bg-[#07130D] text-left text-xs hover:border-[#E8C77E]"
                    >
                      <p className="font-semibold text-[#E8C77E]">{addr.label}</p>
                      <p className="text-[#F3EBDD]">{addr.recipientName}</p>
                      <p className="text-[#BDB8AA]">{addr.line1}, {addr.city} - {addr.pinCode}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customer & Delivery Details */}
            <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4 text-xs">
              <h2 className="font-serif-display text-2xl text-[#F3EBDD]">1. Customer &amp; Delivery Address</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">Indian Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#BDB8AA] mb-1">Street Address / Apartment / Landmark</label>
                <input
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="Flat 1402, Emerald Towers, Worli Sea Face"
                  className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#BDB8AA] mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 text-[#F3EBDD]"
                  />
                </div>
                <div>
                  <label className="block text-[#BDB8AA] mb-1">6-Digit PIN Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="400018"
                    className="w-full bg-[#07130D] border border-[#C99A42]/30 rounded px-3 py-2.5 font-mono-tabular text-[#F3EBDD]"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-3 text-xs">
              <h2 className="font-serif-display text-2xl text-[#F3EBDD]">2. Delivery &amp; Fulfillment Method</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('white_glove')}
                  className={`p-4 rounded border text-left ${
                    deliveryMethod === 'white_glove'
                      ? 'border-[#E8C77E] bg-[#10251A]'
                      : 'border-[#C99A42]/25 bg-[#07130D]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#E8C77E] font-medium">
                    <Truck className="w-4 h-4" />
                    <span>White-Glove / Concierge Delivery</span>
                  </div>
                  <p className="text-[#BDB8AA] mt-1">
                    Room placement, furniture assembly, and digital onboarding for design packages.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('standard')}
                  className={`p-4 rounded border text-left ${
                    deliveryMethod === 'standard'
                      ? 'border-[#E8C77E] bg-[#10251A]'
                      : 'border-[#C99A42]/25 bg-[#07130D]'
                  }`}
                >
                  <p className="text-[#F3EBDD] font-medium">Standard Insured Dispatch</p>
                  <p className="text-[#BDB8AA] mt-1">Protective wooden crating delivered to doorstep.</p>
                </button>
              </div>
              <p className="text-[11px] text-[#E8C77E]">
                Estimated Delivery: {serverBreakdown.estimatedDelivery}
              </p>
            </div>

            {/* Payment Method */}
            <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4 text-xs">
              <h2 className="font-serif-display text-2xl text-[#F3EBDD]">3. Payment Method</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-4 rounded border text-left ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#E8C77E] bg-[#10251A]'
                      : 'border-[#C99A42]/25 bg-[#07130D]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[#E8C77E] font-medium">
                    <CreditCard className="w-4 h-4" />
                    <span>Razorpay Test Mode (UPI / Cards / NetBanking)</span>
                  </div>
                  <p className="text-[#BDB8AA] mt-1">
                    Cryptographically verified on server before marking paid.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={!codEligible}
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded border text-left disabled:opacity-40 ${
                    paymentMethod === 'cod'
                      ? 'border-[#E8C77E] bg-[#10251A]'
                      : 'border-[#C99A42]/25 bg-[#07130D]'
                  }`}
                >
                  <p className="text-[#F3EBDD] font-medium">Cash on Delivery (COD)</p>
                  <p className="text-[#BDB8AA] mt-1">
                    {codEligible
                      ? 'Pay on doorstep delivery for physical furniture & decor.'
                      : 'Available for physical products only (packages require online booking).'}
                  </p>
                </button>
              </div>

              {paymentMethod === 'razorpay' && razorpayConfigured === false && (
                <div className="p-3.5 rounded border border-[#C99A42]/35 bg-[#050705] flex items-start gap-2.5 text-[#BDB8AA]">
                  <Info className="w-4 h-4 text-[#E8C77E] shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-[#E8C77E]">Razorpay Setup Note:</strong> Test Mode keys (
                    <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code>) are not configured in Secrets yet. Submitting now creates a <strong>Pending Payment</strong> order record without falsely marking it paid.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5 rounded-lg border border-[#C99A42]/35 bg-[#050705] p-6 space-y-5 sticky top-24">
            <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Order Summary</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-xs border-b border-[#C99A42]/15 pb-3">
                  <div>
                    <p className="text-[#F3EBDD] font-medium">{item.title}</p>
                    <p className="text-[#BDB8AA]">
                      {item.itemType === 'package'
                        ? 'Design Service Package'
                        : item.variant || item.subtitle}{' '}
                      × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-[#E8C77E] shrink-0">
                    {formatInr(item.priceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Control */}
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Demo code: WELCOME10"
                className="flex-1 bg-[#0A1710] border border-[#C99A42]/30 rounded px-3 py-2 text-xs uppercase text-[#F3EBDD]"
              />
              {couponCode ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="px-3 py-2 rounded border border-red-400/40 text-xs text-red-300"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void applyCoupon(couponInput)}
                  className="px-4 py-2 rounded border border-[#C99A42]/45 text-xs text-[#E8C77E] inline-flex items-center gap-1"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Apply</span>
                </button>
              )}
            </div>

            <div className="space-y-2 text-xs text-[#BDB8AA] pt-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(serverBreakdown.subtotalInr)}</span>
              </div>
              {serverBreakdown.discountInr > 0 && (
                <div className="flex justify-between text-[#E8C77E]">
                  <span>Demo Coupon ({couponCode})</span>
                  <span className="font-mono-tabular">−{formatInr(serverBreakdown.discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(serverBreakdown.taxInr)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery &amp; Crating</span>
                <span className="font-mono-tabular text-[#F3EBDD]">
                  {serverBreakdown.deliveryInr === 0 ? 'Complimentary' : formatInr(serverBreakdown.deliveryInr)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#C99A42]/25 text-base font-semibold text-[#F3EBDD]">
                <span>Final Payable</span>
                <span className="font-mono-tabular text-[#E8C77E]">{formatInr(serverBreakdown.totalInr)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full btn-gold-gradient py-3.5 rounded text-xs font-semibold uppercase tracking-wider"
            >
              {placingOrder
                ? 'Processing...'
                : paymentMethod === 'cod'
                  ? 'Place Cash on Delivery Order'
                  : razorpayConfigured
                    ? 'Pay with Razorpay (Test Mode)'
                    : 'Submit Pending Payment Order'}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#BDB8AA]">
              <ShieldCheck className="w-4 h-4 text-[#C99A42]" />
              <span>Server-verified pricing, GST &amp; protected order history</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
