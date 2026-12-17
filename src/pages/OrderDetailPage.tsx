import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Package, ShieldAlert, Truck, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatDateReadable, formatInr } from '../lib/format';
import { extractCatalogBaseId } from '../lib/pricing';
import { LuxuryVisualMedia } from '../components/LuxuryVisualMedia';
import type { Order, OrderStatus } from '../types/luxora';

const STATUS_TIMELINE: Array<{ key: OrderStatus; label: string }> = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { user, isAdmin, authReady, openAuthModal } = useAuth();
  const { addToast } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !orderId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setAccessError('');

    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (cancelled) return;
        if (!snap.exists()) {
          setAccessError('Order not found.');
        } else {
          const data = { ...(snap.data() as Order), id: snap.id };
          if (data.userId !== user.uid && !isAdmin) {
            setAccessError('Access restricted. You can only view your own orders.');
          } else {
            setOrder(data);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAccessError('Access restricted or order could not be retrieved.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin, orderId]);

  const handleCancelOrder = async () => {
    if (!order) return;
    if (['shipped', 'out_for_delivery', 'delivered', 'cancelled'].includes(order.orderStatus)) {
      return;
    }
    setCancelling(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setOrder({ ...order, orderStatus: 'cancelled' });
      addToast(`Order ${order.orderRef} cancelled.`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setCancelling(false);
    }
  };

  if (!authReady || loading) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex items-center justify-center p-6">
        <p className="text-sm text-[#BDB8AA]">Loading order record...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#C99A42]" />
        <h1 className="font-serif-display text-3xl">Protected Order Record</h1>
        <p className="text-sm text-[#BDB8AA]">Sign in to view this LUXORA order and tracking timeline.</p>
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

  if (accessError || !order) {
    return (
      <div className="min-h-[70vh] bg-[#07130D] text-[#F3EBDD] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-[#C99A42]" />
        <h1 className="font-serif-display text-3xl">{accessError || 'Order Not Found'}</h1>
        <Link to="/dashboard?tab=orders" className="btn-gold-gradient px-6 py-2.5 rounded text-xs font-semibold uppercase">
          Return to My Orders
        </Link>
      </div>
    );
  }

  const normalizedStatus: OrderStatus =
    order.orderStatus === 'in_design' ? 'processing' : order.orderStatus === 'pending' ? 'placed' : order.orderStatus;
  const activeStepIdx = STATUS_TIMELINE.findIndex((s) => s.key === normalizedStatus);
  const canCancel = !['shipped', 'out_for_delivery', 'delivered', 'cancelled'].includes(order.orderStatus);
  const taxInr =
    typeof order.taxInr === 'number'
      ? order.taxInr
      : Math.round(Math.max(0, order.subtotalInr - order.discountInr) * 0.18);

  return (
    <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] py-12">
      <div className="max-w-5xl mx-auto px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/dashboard?tab=orders"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E8C77E] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Orders</span>
          </Link>
          {canCancel && (
            <button
              type="button"
              disabled={cancelling}
              onClick={() => void handleCancelOrder()}
              className="px-4 py-2 rounded border border-red-400/40 text-xs text-red-300 hover:bg-red-950/30 disabled:opacity-40"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>

        {/* Order Header */}
        <div className="p-6 rounded-lg border border-[#C99A42]/30 bg-[#0A1710] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono-tabular text-xs text-[#C99A42] uppercase tracking-widest">{order.orderRef}</p>
            <h1 className="font-serif-display text-3xl sm:text-4xl text-[#F3EBDD] mt-1">
              Order Details &amp; Tracking
            </h1>
            <p className="text-xs text-[#BDB8AA] mt-1">
              Placed on {formatDateReadable(order.createdAt)} · Customer: {order.customerName}
            </p>
          </div>
          <div className="sm:text-right space-y-1">
            <span className="inline-block px-3 py-1 rounded border border-[#C99A42]/45 bg-[#050705] text-xs uppercase tracking-wider text-[#E8C77E]">
              {order.orderStatus.replace(/_/g, ' ')}
            </span>
            <p className="font-mono-tabular text-2xl font-semibold text-[#F3EBDD]">
              {formatInr(order.totalInr)}
            </p>
          </div>
        </div>

        {/* Status Progression */}
        <div className="p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4">
          <h2 className="font-serif-display text-2xl text-[#E8C77E]">Fulfillment Timeline</h2>
          {order.orderStatus === 'cancelled' ? (
            <div className="flex items-center gap-3 p-4 rounded border border-red-400/35 bg-red-950/20 text-xs text-red-200">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>This order was cancelled. If you were charged online, refunds are coordinated by LUXORA Studio Concierge.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
              {STATUS_TIMELINE.map((step, idx) => {
                const reached = activeStepIdx >= idx;
                return (
                  <div
                    key={step.key}
                    className={`p-3 rounded border ${
                      reached
                        ? 'border-[#C99A42]/60 bg-[#10251A] text-[#E8C77E]'
                        : 'border-[#C99A42]/15 bg-[#050705] text-[#BDB8AA]/60'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 mb-1.5 ${reached ? 'text-[#E8C77E]' : 'opacity-30'}`} />
                    <p className="font-medium leading-snug">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Items + Summary Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-6 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-4">
            <div className="flex items-center gap-2 text-[#E8C77E]">
              <Package className="w-4 h-4" />
              <h2 className="font-serif-display text-2xl">Ordered Pieces ({order.items.length})</h2>
            </div>
            <div className="space-y-3">
              {order.items.map((item, idx) => {
                const baseId = extractCatalogBaseId(item);
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className="flex gap-4 p-3 rounded border border-[#C99A42]/15 bg-[#050705] items-center"
                  >
                    <Link
                      to={item.itemType === 'package' ? '/packages' : `/shop/${baseId}`}
                      className="w-16 h-16 rounded overflow-hidden shrink-0 border border-[#C99A42]/20"
                    >
                      <LuxuryVisualMedia
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        visualTheme={item.visualTheme || 'photo'}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#F3EBDD]">{item.title}</p>
                      <p className="text-xs text-[#BDB8AA]">
                        {item.variant || item.subtitle} · Qty {item.quantity} × {formatInr(item.priceInr)}
                      </p>
                    </div>
                    <p className="font-mono-tabular text-sm text-[#E8C77E] shrink-0">
                      {formatInr(item.priceInr * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-lg border border-[#C99A42]/30 bg-[#050705] space-y-3 text-xs">
              <h2 className="font-serif-display text-2xl text-[#F3EBDD]">Payment Breakdown</h2>
              <div className="flex justify-between text-[#BDB8AA]">
                <span>Subtotal</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(order.subtotalInr)}</span>
              </div>
              <div className="flex justify-between text-[#E8C77E]">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-mono-tabular">
                  {order.discountInr > 0 ? `−${formatInr(order.discountInr)}` : '₹0'}
                </span>
              </div>
              <div className="flex justify-between text-[#BDB8AA]">
                <span>GST (18%)</span>
                <span className="font-mono-tabular text-[#F3EBDD]">{formatInr(taxInr)}</span>
              </div>
              <div className="flex justify-between text-[#BDB8AA]">
                <span>Shipping &amp; Crating</span>
                <span className="font-mono-tabular text-[#F3EBDD]">
                  {order.deliveryInr === 0 ? 'Complimentary' : formatInr(order.deliveryInr)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#C99A42]/20 text-base font-semibold text-[#F3EBDD]">
                <span>Final Payable</span>
                <span className="font-mono-tabular text-[#E8C77E]">{formatInr(order.totalInr)}</span>
              </div>
              <div className="pt-3 border-t border-[#C99A42]/15 space-y-1 text-[#BDB8AA]">
                <p>
                  Method: <span className="uppercase text-[#F3EBDD]">{order.paymentMethod}</span> · Status:{' '}
                  <span className="uppercase text-[#E8C77E]">{order.paymentStatus}</span>
                </p>
                {order.razorpayPaymentId && (
                  <p className="font-mono-tabular text-[11px]">
                    Payment Ref: {order.razorpayPaymentId}
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 rounded-lg border border-[#C99A42]/25 bg-[#0A1710] space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#E8C77E] uppercase tracking-wider font-semibold">
                <Truck className="w-4 h-4" />
                <span>Shipping &amp; Contact</span>
              </div>
              <p className="text-[#F3EBDD]">{order.customerName}</p>
              {order.customerPhone && <p className="text-[#BDB8AA] font-mono-tabular">{order.customerPhone}</p>}
              <p className="text-[#BDB8AA]">{order.shippingAddress || 'Digital Delivery'}</p>
              <p className="text-[#E8C77E]">
                Est. Delivery: {order.estimatedDelivery || '5–9 business days'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
