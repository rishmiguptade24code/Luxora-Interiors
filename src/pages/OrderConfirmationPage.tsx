import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle2, Clock, PackageCheck, ShieldAlert, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { formatDateReadable, formatInr } from '../lib/format';
import type { Order } from '../types/luxora';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { user, authReady, openAuthModal } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!authReady) return;
    if (!user || !orderId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (cancelled) return;
        if (!snap.exists()) {
          setErrorMsg('Order confirmation record not found.');
        } else {
          setOrder({ ...(snap.data() as Order), id: snap.id });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('You do not have permission to view this order confirmation.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, orderId]);

  if (!authReady || loading) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex items-center justify-center p-6">
        <p className="text-sm text-[#BDB8AA]">Loading your LUXORA order confirmation...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#C99A42]" />
        <h1 className="font-serif-display text-3xl">Sign In to View Order Confirmation</h1>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#C99A42]" />
        <h1 className="font-serif-display text-3xl">{errorMsg || 'Order Not Found'}</h1>
        <Link to="/dashboard?tab=orders" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
          View My Orders
        </Link>
      </div>
    );
  }

  const taxInr =
    typeof order.taxInr === 'number'
      ? order.taxInr
      : Math.round(Math.max(0, order.subtotalInr - order.discountInr) * 0.18);

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-4xl mx-auto px-6 space-y-8">
        {/* Confirmation Hero Card */}
        <div className="rounded-lg border border-[#C99A42]/40 bg-[#0A1710] p-8 text-center space-y-4">
          {order.paymentStatus === 'paid' || order.paymentMethod === 'cod' ? (
            <CheckCircle2 className="w-14 h-14 text-[#E8C77E] mx-auto" />
          ) : (
            <Clock className="w-14 h-14 text-[#E8C77E] mx-auto" />
          )}
          <p className="text-xs uppercase tracking-[0.24em] text-[#C99A42]">
            {order.paymentStatus === 'paid'
              ? 'Payment Verified & Order Confirmed'
              : order.paymentMethod === 'cod'
                ? 'Cash on Delivery Order Placed'
                : 'Order Recorded — Pending Online Payment'}
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#F3EBDD]">
            Thank You, {order.customerName}
          </h1>
          <p className="text-sm text-[#BDB8AA]">
            Order Reference:{' '}
            <span className="font-mono-tabular text-[#E8C77E] font-semibold">{order.orderRef}</span> · Placed on{' '}
            {formatDateReadable(order.createdAt)}
          </p>
        </div>

        {/* Meta Grid */}
        <div className="grid sm:grid-cols-2 gap-5 text-xs">
          <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
            <div className="flex items-center gap-2 text-[#E8C77E] uppercase tracking-wider font-semibold">
              <Truck className="w-4 h-4" />
              <span>Delivery &amp; Schedule</span>
            </div>
            <p className="text-[#F3EBDD]">{order.shippingAddress || 'Digital Delivery'}</p>
            {order.pinCode && (
              <p className="text-[#BDB8AA] font-mono-tabular">PIN Code: {order.pinCode}</p>
            )}
            <p className="text-[#E8C77E] pt-1">
              Estimated Delivery: {order.estimatedDelivery || '5–9 business days'}
            </p>
          </div>

          <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2">
            <div className="flex items-center gap-2 text-[#E8C77E] uppercase tracking-wider font-semibold">
              <PackageCheck className="w-4 h-4" />
              <span>Order &amp; Payment Status</span>
            </div>
            <p className="flex justify-between">
              <span className="text-[#BDB8AA]">Order Status:</span>
              <span className="text-[#F3EBDD] uppercase">{order.orderStatus.replace(/_/g, ' ')}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-[#BDB8AA]">Payment Method:</span>
              <span className="text-[#F3EBDD] uppercase">{order.paymentMethod}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-[#BDB8AA]">Payment Status:</span>
              <span className="text-[#E8C77E] uppercase">{order.paymentStatus}</span>
            </p>
          </div>
        </div>

        {/* Itemized Invoice */}
        <div className="rounded-lg border border-[#C99A42]/30 bg-[#050705] p-6 space-y-5">
          <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Purchased Items &amp; Tax Breakdown</h2>
          <div className="divide-y divide-[#C99A42]/15">
            {order.items.map((item, idx) => (
              <div key={`${item.id}_${idx}`} className="py-3 flex justify-between gap-4 text-xs">
                <div>
                  <p className="text-sm font-medium text-[#F3EBDD]">{item.title}</p>
                  <p className="text-[#BDB8AA]">
                    {item.variant || item.subtitle} · {item.itemType} · Qty {item.quantity} ×{' '}
                    <span className="font-mono-tabular">{formatInr(item.priceInr)}</span>
                  </p>
                </div>
                <span className="font-mono-tabular text-sm text-[#E8C77E] shrink-0">
                  {formatInr(item.priceInr * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#C99A42]/25 space-y-2 text-xs text-[#BDB8AA]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(order.subtotalInr)}</span>
            </div>
            <div className="flex justify-between text-[#E8C77E]">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
              <span className="font-mono-tabular">
                {order.discountInr > 0 ? `−${formatInr(order.discountInr)}` : '₹0'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST (18%)</span>
              <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(taxInr)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping &amp; Crating</span>
              <span className="font-mono-tabular text-[#F3EBDD]">
                {order.deliveryInr === 0 ? 'Complimentary' : formatInr(order.deliveryInr)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#C99A42]/25 text-base font-semibold text-[#F3EBDD]">
              <span>Final Payable</span>
              <span className="font-mono-tabular text-[#E8C77E]">{formatInr(order.totalInr)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to={`/orders/${order.id}`}
            className="btn-gold-gradient px-6 py-3 rounded text-xs font-semibold uppercase tracking-wider"
          >
            View Order Details &amp; Tracking
          </Link>
          <Link
            to="/dashboard?tab=orders"
            className="px-5 py-3 rounded border border-[#C99A42]/45 text-xs font-semibold uppercase text-[#E8C77E] hover:bg-[#10251A]"
          >
            My Orders in Dashboard
          </Link>
          <Link
            to="/shop"
            className="px-5 py-3 rounded border border-[#C99A42]/25 text-xs text-[#BDB8AA] hover:text-[#F3EBDD]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
