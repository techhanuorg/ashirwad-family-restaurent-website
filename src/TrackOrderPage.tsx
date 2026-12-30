import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bike, CheckCircle2, Clock3, Phone } from 'lucide-react';
import { fetchTrackOrder, type TrackOrderPayload } from './lib/ashirwadApi';
import './restaurant-home.css';

const STEPS = [
  { key: 'CONFIRMED', label: 'Order Confirmed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
] as const;

function getStepIndex(order: TrackOrderPayload): number {
  if (order.deliveryStatus === 'DELIVERED' || order.status === 'COMPLETED') return 3;
  if (order.deliveryStatus === 'OUT_FOR_DELIVERY') return 2;
  if (order.status === 'PREPARING' || order.status === 'READY') return 1;
  return 0;
}

export function TrackOrderPage() {
  const { trackingToken } = useParams<{ trackingToken: string }>();
  const [order, setOrder] = useState<TrackOrderPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!trackingToken) return;
    const apiBase = (
      import.meta.env.VITE_POS_API_URL || 'https://ashirwad-familiy-restaurent-management.onrender.com'
    ).replace(/\/+$/, '');

    const load = () => {
      fetchTrackOrder(trackingToken)
        .then((d) => {
          setOrder(d);
          setError(null);
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load order status'));
    };
    load();

    let sseConnected = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    const startFallback = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        if (document.visibilityState === 'visible') load();
      }, 5000);
    };
    const stopFallback = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const es = new EventSource(`${apiBase}/api/events/public/${encodeURIComponent(trackingToken)}`);
    es.onopen = () => {
      sseConnected = true;
      stopFallback();
    };
    es.onmessage = () => load();
    es.onerror = () => {
      sseConnected = false;
      startFallback();
    };
    const onVis = () => {
      if (!sseConnected && document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      es.close();
      stopFallback();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [trackingToken]);

  const currentIdx = order ? getStepIndex(order) : 0;

  return (
    <div className="restaurant-site" style={{ minHeight: '100vh' }}>
      <header className="r-header">
        <Link className="r-policy-brand" to="/">Aashirwad</Link>
        <Link className="r-text-link" to="/menu">
          <ArrowLeft size={17} /> Back to Menu
        </Link>
      </header>

      <main className="r-section" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="r-eyebrow">
          <span /> LIVE ORDER TRACKING
        </div>
        <h1 className="r-page-title">Track your delivery</h1>

        {error && (
          <div style={{ padding: 16, border: '1px solid #c43d3d', borderRadius: 10, color: '#8a1c1c', background: '#fff5f5', marginTop: 16 }}>
            {error}
          </div>
        )}

        {!order && !error && <p style={{ marginTop: 20 }}>Loading live kitchen &amp; rider status...</p>}

        {order && (
          <div style={{ background: '#fffaf0', border: '1px solid var(--line)', borderRadius: 12, padding: 20, marginTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold)' }}>TOKEN #{order.tokenNumber}</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>₹{order.totalAmount}</div>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, background: '#efe2cc', padding: '6px 12px', borderRadius: 999 }}>
                <Clock3 size={15} /> ETA ~{order.estimatedMinutes} min
              </div>
            </div>

            {/* 4-Step Delivery Timeline */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, marginTop: 20 }}>
              {STEPS.map((st, idx) => {
                const active = idx <= currentIdx;
                return (
                  <div
                    key={st.key}
                    style={{
                      padding: '10px 8px',
                      borderRadius: 8,
                      textAlign: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      background: active ? '#38251a' : '#f1e5d0',
                      color: active ? '#fff6e5' : 'var(--muted)',
                    }}
                  >
                    <CheckCircle2 size={14} style={{ display: 'inline', marginBottom: 2 }} />
                    <div>{st.label}</div>
                  </div>
                );
              })}
            </div>

            {/* Rider Contact shown only when Out for Delivery */}
            {order.rider && (
              <div
                style={{
                  marginTop: 18,
                  padding: 14,
                  borderRadius: 10,
                  background: '#efe2cc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                  <Bike size={18} /> Rider: {order.rider.name}
                </div>
                <a
                  href={`tel:${order.rider.phone}`}
                  className="r-primary"
                  style={{ minHeight: 40, padding: '0 14px', fontSize: 13 }}
                >
                  <Phone size={15} /> Call Rider
                </a>
              </div>
            )}

            {/* Ordered Items */}
            <div style={{ marginTop: 18, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>ORDER SUMMARY</div>
              {order.items.map((it, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '4px 0' }}>
                  <span>{it.quantity} × {it.itemName}</span>
                </div>
              ))}
              {order.deliveryCharge ? (
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  Includes ₹{order.deliveryCharge} delivery charge
                </div>
              ) : null}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
