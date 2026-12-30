import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useLiveMenu } from './lib/useLiveMenu';
import {
  fetchDeliveryQuote,
  lookupSavedAddress,
  submitPublicOrder,
  type DeliveryQuote,
  type PublicMenuItem,
} from './lib/ashirwadApi';
import './restaurant-home.css';

interface CartRow {
  item: PublicMenuItem;
  qty: number;
  unitPrice: number;
}

export function MenuPage() {
  const { categories, combos, offers, deliveryZones, settings, loading, isFallback } = useLiveMenu();
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  const [cart, setCart] = useState<CartRow[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderType, setOrderType] = useState<'DELIVERY' | 'TAKEAWAY'>('DELIVERY');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddr, setDeliveryAddr] = useState('');
  const [landmark, setLandmark] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [savedSuggest, setSavedSuggest] = useState<{
    customerName?: string | null;
    deliveryAddr?: string | null;
    landmark?: string | null;
    lat?: number | null;
    lng?: number | null;
  } | null>(null);
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [paymentChoice, setPaymentChoice] = useState<'COD' | 'UPI_ADVANCE'>('COD');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    tokenNumber: number;
    trackingToken?: string | null;
    totalAmount: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedCatId && categories.length > 0) {
      setSelectedCatId(categories[0].id);
    }
  }, [categories, selectedCatId]);

  useEffect(() => {
    if (!zoneId && deliveryZones.length > 0) {
      setZoneId(deliveryZones[0].id);
    }
  }, [deliveryZones, zoneId]);

  const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const itemCount = cart.reduce((s, c) => s + c.qty, 0);

  // Saved address lookup on phone entry
  useEffect(() => {
    const clean = customerPhone.replace(/\D/g, '');
    if (clean.length < 10 || orderType !== 'DELIVERY') {
      setSavedSuggest(null);
      return;
    }
    const t = setTimeout(() => {
      lookupSavedAddress(clean)
        .then((res) => {
          if (res.found && res.saved) setSavedSuggest(res.saved);
          else setSavedSuggest(null);
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, [customerPhone, orderType]);

  // Live server delivery quote
  useEffect(() => {
    if (!checkoutOpen || orderType !== 'DELIVERY' || subtotal <= 0) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    fetchDeliveryQuote({
      subtotal,
      lat: coords?.lat,
      lng: coords?.lng,
      zoneId: zoneId || undefined,
      customerPhone: customerPhone.replace(/\D/g, '') || undefined,
    }).then((res) => {
      setQuote(res.quote || null);
      setQuoteError(res.error || null);
      if (res.quote?.requireAdvance) {
        setPaymentChoice('UPI_ADVANCE');
      }
    });
  }, [checkoutOpen, orderType, subtotal, coords, zoneId, customerPhone]);

  function addCart(item: PublicMenuItem) {
    const unitPrice = Number(item.offerPrice || item.basePrice);
    setCart((prev) => {
      const existing = prev.find((r) => r.item.id === item.id);
      if (existing) {
        return prev.map((r) => (r.item.id === item.id ? { ...r, qty: r.qty + 1 } : r));
      }
      return [...prev, { item, qty: 1, unitPrice }];
    });
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((r) => (r.item.id === id ? { ...r, qty: r.qty + delta } : r))
        .filter((r) => r.qty > 0)
    );
  }

  function shareLivePin() {
    if (!navigator.geolocation) {
      setSubmitError('GPS location is not supported on this device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSubmitError(null);
      },
      () => setSubmitError('Could not read GPS location. Please allow location permission or type your address.')
    );
  }

  async function handleOrderSubmit(e: FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await submitPublicOrder({
        orderType,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddr: orderType === 'DELIVERY' ? deliveryAddr.trim() : undefined,
        landmark: orderType === 'DELIVERY' ? landmark.trim() || undefined : undefined,
        mapPinUrl: coords ? `https://maps.google.com/?q=${coords.lat},${coords.lng}` : undefined,
        lat: coords?.lat,
        lng: coords?.lng,
        zoneId: orderType === 'DELIVERY' ? zoneId || undefined : undefined,
        paymentChoice: quote?.requireAdvance ? 'UPI_ADVANCE' : paymentChoice,
        notes: notes.trim() || undefined,
        idempotencyKey: `web-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        items: cart.map((c) => ({ menuItemId: c.item.id, quantity: c.qty })),
      });
      setPlacedOrder(res.order);
      setCart([]);
      setCheckoutOpen(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit order');
    } finally {
      setSubmitting(false);
    }
  }

  const activeCategory = categories.find((c) => c.id === selectedCatId) || categories[0];
  const filteredDishes = (activeCategory?.items || []).filter((i) => {
    const matchesSearch = !search.trim() || i.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesVeg = !vegOnly || i.foodType === 'VEG';
    return matchesSearch && matchesVeg;
  });

  const waNumber = settings?.whatsappNumber?.replace(/\D/g, '') || '';
  const waMsg = encodeURIComponent(`Hello, I would like to ask about the menu at ${settings?.restaurantName || 'Aashirwad Family Restaurant'}.`);
  const freeTarget = quote?.freeAbove ?? (settings?.freeDeliveryAbove ? Number(settings.freeDeliveryAbove) : null);
  const amountToFree = freeTarget && subtotal < freeTarget ? freeTarget - subtotal : 0;

  return (
    <div className="restaurant-site" style={{ paddingBottom: itemCount > 0 ? 96 : 24 }}>
      {settings?.announcementText && (
        <div style={{ background: '#38251a', color: '#fff6e5', textAlign: 'center', padding: '8px 14px', fontSize: 12, fontWeight: 600 }}>
          {settings.announcementText}
        </div>
      )}

      <header className="r-header" style={{ padding: '0 14px', gap: 8 }}>
        <Link className="r-policy-brand" to="/" style={{ fontSize: 26 }}>Aashirwad</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          {itemCount > 0 && (
            <button type="button" className="r-primary" style={{ minHeight: 38, padding: '0 10px', fontSize: 12, whiteSpace: 'nowrap' }} onClick={() => setCheckoutOpen(true)}>
              <ShoppingBag size={14} /> {itemCount} • ₹{subtotal}
            </button>
          )}
          <Link className="r-text-link" to="/" style={{ fontSize: 13, paddingBottom: 0 }}><ArrowLeft size={15} /> Home</Link>
        </div>
      </header>

      <main className="r-section">
        <div className="r-eyebrow"><span /> FROM OUR KITCHEN</div>
        <h1 className="r-page-title">{settings?.restaurantName || 'Aashirwad'} Menu</h1>

        {settings?.isStoreOpen === false && (
          <div style={{ padding: 14, borderRadius: 10, background: '#fff0f0', border: '1px solid #c43d3d', color: '#8a1c1c', marginTop: 14, fontWeight: 600, fontSize: 13 }}>
            Kitchen is currently closed for online orders ({settings.timingsLabel || '10:30 AM – 10:30 PM'}).
          </div>
        )}

        {isFallback && (
          <p className="r-menu-note">Showing offline preview menu while connecting to live kitchen server.</p>
        )}

        {placedOrder && (
          <div style={{ marginTop: 18, padding: 18, borderRadius: 12, background: '#efe2cc', border: '1px solid var(--gold)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 16 }}>
              <CheckCircle2 size={20} color="#176b45" /> Order Confirmed! Token #{placedOrder.tokenNumber} · ₹{placedOrder.totalAmount}
            </div>
            {placedOrder.trackingToken && (
              <div style={{ marginTop: 10 }}>
                <Link className="r-primary" style={{ minHeight: 42 }} to={`/track/${placedOrder.trackingToken}`}>
                  Track Live Delivery Status <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Live Unified Offers */}
        {offers.filter((o) => o.placement === 'MENU_BANNER' || o.placement === 'ALL').length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginTop: 18 }}>
            {offers
              .filter((o) => o.placement === 'MENU_BANNER' || o.placement === 'ALL')
              .map((o) => (
                <div key={o.id} style={{ padding: 14, borderRadius: 10, background: '#fffaf0', border: '1px solid var(--gold)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <Tag size={17} color="#a66b25" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontSize: 13 }}>
                    <strong>{o.title}</strong> {o.discountText ? `• ${o.discountText}` : ''}
                    {o.description && <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>{o.description}</div>}
                    <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>CODE: {o.code}</div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Live Combos */}
        {combos.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Sparkles size={18} color="#a66b25" /> Value Meal Combos
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              {combos.map((c) => {
                const inCart = cart.find((r) => r.item.id === c.id)?.qty || 0;
                return (
                  <div key={`combo-${c.id}`} style={{ padding: 14, borderRadius: 10, background: '#fffaf0', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      <strong>{c.name}</strong>
                      {Array.isArray(c.comboItemsJson) && (
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{c.comboItemsJson.join(' + ')}</div>
                      )}
                      <div style={{ fontWeight: 700, marginTop: 4 }}>
                        ₹{c.offerPrice || c.basePrice}
                        {c.offerPrice && <span style={{ textDecoration: 'line-through', color: 'var(--muted)', marginLeft: 6, fontSize: 12 }}>₹{c.basePrice}</span>}
                      </div>
                    </div>
                    {inCart === 0 ? (
                      <button type="button" onClick={() => addCart(c)} className="r-secondary" style={{ minHeight: 40, padding: '0 14px' }}>+ Add</button>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button type="button" onClick={() => changeQty(c.id, -1)} style={{ padding: 6, border: '1px solid var(--line)', borderRadius: 6 }}><Minus size={14} /></button>
                        <strong>{inCart}</strong>
                        <button type="button" onClick={() => changeQty(c.id, 1)} style={{ padding: 6, border: '1px solid var(--line)', borderRadius: 6 }}><Plus size={14} /></button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search & Pure Veg Filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
          <input
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: '1 1 220px', minHeight: 44, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#fffaf0' }}
          />
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={vegOnly ? 'r-primary' : 'r-secondary'}
            style={{ minHeight: 44 }}
          >
            Pure Veg Only
          </button>
        </div>

        {/* Category Selector Tabs */}
        <div className="r-categories" style={{ marginTop: 18 }}>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`r-category ${activeCategory?.id === c.id ? 'selected' : ''}`}
              onClick={() => setSelectedCatId(c.id)}
              aria-pressed={activeCategory?.id === c.id}
            >
              <span>
                <strong>{c.name}</strong>
                <small>{c.items.length} dishes</small>
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>

        {/* Dish List */}
        <div className="r-items">
          <h3>{activeCategory?.name || (loading ? 'Loading menu...' : 'Dishes')}</h3>
          {filteredDishes.map((dish) => {
            const inCart = cart.find((r) => r.item.id === dish.id)?.qty || 0;
            const disabledAdd = settings?.isStoreOpen === false;
            return (
              <div key={dish.id} style={{ alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        border: `1.5px solid ${dish.foodType === 'NON_VEG' ? '#b91c1c' : '#176b45'}`,
                        display: 'inline-block',
                        background: dish.foodType === 'NON_VEG' ? '#b91c1c' : '#176b45',
                      }}
                    />
                    <b>{dish.name}</b>
                  </div>
                  {dish.description && <small>{dish.description}</small>}
                  <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>
                    {isFallback ? 'Confirm price with restaurant' : `₹${dish.offerPrice || dish.basePrice}`}
                    {!isFallback && dish.offerPrice && (
                      <span style={{ textDecoration: 'line-through', color: 'var(--muted)', marginLeft: 6, fontSize: 12 }}>
                        ₹{dish.basePrice}
                      </span>
                    )}
                  </div>
                </div>

                {!disabledAdd && (
                  inCart === 0 ? (
                    <button
                      type="button"
                      onClick={() => addCart(dish)}
                      className="r-secondary"
                      style={{ minHeight: 42, padding: '0 16px' }}
                    >
                      + Add
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#38251a', color: '#fff6e5', padding: '4px 10px', borderRadius: 8 }}>
                      <button type="button" onClick={() => changeQty(dish.id, -1)} style={{ color: '#fff', padding: 4 }}><Minus size={14} /></button>
                      <strong>{inCart}</strong>
                      <button type="button" onClick={() => changeQty(dish.id, 1)} style={{ color: '#fff', padding: 4 }}><Plus size={14} /></button>
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>

        {waNumber && (
          <a
            className="r-primary"
            style={{ marginTop: 22 }}
            href={`https://wa.me/91${waNumber}?text=${waMsg}`}
            target="_blank"
            rel="noreferrer"
          >
            Ask on WhatsApp <ArrowRight size={18} />
          </a>
        )}
      </main>

      {/* Sticky Bottom Cart Bar */}
      {itemCount > 0 && !checkoutOpen && (
        <div style={{ position: 'fixed', bottom: 14, left: 14, right: 14, zIndex: 15, display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="r-primary"
            style={{ width: 'min(680px, 100%)', justifyContent: 'space-between', padding: '14px 20px', borderRadius: 12, boxShadow: '0 10px 30px #20140d44' }}
          >
            <span>{itemCount} items • ₹{subtotal}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>View Cart &amp; Checkout <ArrowRight size={17} /></span>
          </button>
        </div>
      )}

      {/* Delivery & Takeaway Checkout Modal */}
      {checkoutOpen && (
        <div className="r-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCheckoutOpen(false); }}>
          <div className="r-dialog" role="dialog" aria-modal="true" style={{ width: 'min(100%, 500px)' }}>
            <button type="button" className="r-close" onClick={() => setCheckoutOpen(false)} aria-label="Close cart"><X size={18} /></button>
            <div className="r-eyebrow"><span /> CHECKOUT</div>
            <h2>Complete your order</h2>

            {submitError && (
              <div style={{ padding: 10, borderRadius: 8, background: '#fff0f0', color: '#8a1c1c', fontSize: 13, marginBottom: 12 }}>
                {submitError}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '12px 0' }}>
              <button
                type="button"
                className={orderType === 'DELIVERY' ? 'r-primary' : 'r-secondary'}
                style={{ minHeight: 42 }}
                onClick={() => setOrderType('DELIVERY')}
              >
                Home Delivery
              </button>
              <button
                type="button"
                className={orderType === 'TAKEAWAY' ? 'r-primary' : 'r-secondary'}
                style={{ minHeight: 42 }}
                onClick={() => setOrderType('TAKEAWAY')}
              >
                Self Takeaway
              </button>
            </div>

            {orderType === 'DELIVERY' && freeTarget && (
              <div style={{ padding: 10, borderRadius: 8, background: '#efe2cc', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
                {amountToFree > 0
                  ? `Add ₹${amountToFree.toFixed(0)} more to unlock Free Delivery!`
                  : 'Free Delivery unlocked on this order!'}
              </div>
            )}

            <form onSubmit={handleOrderSubmit}>
              <label>
                Your Name
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" />
              </label>
              <label>
                Mobile Number
                <input required type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="10-digit WhatsApp number" />
              </label>

              {orderType === 'DELIVERY' && savedSuggest?.deliveryAddr && (
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryAddr(savedSuggest.deliveryAddr || '');
                    setLandmark(savedSuggest.landmark || '');
                    if (savedSuggest.customerName && !customerName) setCustomerName(savedSuggest.customerName);
                    if (savedSuggest.lat && savedSuggest.lng) setCoords({ lat: savedSuggest.lat, lng: savedSuggest.lng });
                  }}
                  style={{ width: '100%', textAlign: 'left', padding: 10, marginBottom: 12, borderRadius: 8, background: '#efe2cc', border: '1px dashed var(--gold)', fontSize: 12 }}
                >
                  Use saved address: <strong>{savedSuggest.deliveryAddr}</strong>
                </button>
              )}

              {orderType === 'DELIVERY' && (
                <>
                  {deliveryZones.length > 0 && (
                    <label>
                      Delivery Area / Distance Slab
                      <select value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                        {deliveryZones.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.name} ({z.minKm}–{z.maxKm} km • ₹{z.charge})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Delivery Address
                    <input required value={deliveryAddr} onChange={(e) => setDeliveryAddr(e.target.value)} placeholder="House no, Street, Mohalla" />
                  </label>
                  <label>
                    Landmark (Optional)
                    <input value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Near school / temple / chowk" />
                  </label>
                  <button
                    type="button"
                    onClick={shareLivePin}
                    className="r-secondary"
                    style={{ width: '100%', minHeight: 42, marginBottom: 12 }}
                  >
                    <MapPin size={15} /> {coords ? 'Live GPS Pin Attached ✓' : 'Drop Exact Pin / Share Live Location'}
                  </button>
                </>
              )}

              <label>
                Cooking Instructions (Optional)
                <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Less spicy, extra chutney..." />
              </label>

              {quoteError && (
                <div style={{ padding: 10, borderRadius: 8, background: '#fff0f0', color: '#8a1c1c', fontSize: 12, marginBottom: 12 }}>
                  {quoteError}
                </div>
              )}

              {orderType === 'DELIVERY' && quote?.requireAdvance && (
                <div style={{ padding: 10, borderRadius: 8, background: '#fef3c7', border: '1px solid #d97706', color: '#92400e', fontSize: 12, marginBottom: 12 }}>
                  <strong>{quote.advancePercent}% UPI Advance Required</strong> for this order (Pay to UPI: <b>{settings?.upiId || 'Restaurant UPI at confirmation'}</b>). COD is disabled for new numbers or high-value orders.
                </div>
              )}

              {orderType === 'DELIVERY' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                  <button
                    type="button"
                    disabled={Boolean(quote?.requireAdvance) || settings?.codEnabled === false}
                    onClick={() => setPaymentChoice('COD')}
                    className={paymentChoice === 'COD' && !quote?.requireAdvance ? 'r-primary' : 'r-secondary'}
                    style={{ minHeight: 40, opacity: quote?.requireAdvance ? 0.45 : 1 }}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentChoice('UPI_ADVANCE')}
                    className={paymentChoice === 'UPI_ADVANCE' || quote?.requireAdvance ? 'r-primary' : 'r-secondary'}
                    style={{ minHeight: 40 }}
                  >
                    UPI Pay / Advance
                  </button>
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10, marginBottom: 12, fontSize: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Items Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {orderType === 'DELIVERY' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)', fontSize: 13 }}>
                    <span>Delivery Charge {quote?.distanceKm ? `(${quote.distanceKm} km)` : ''}</span>
                    <span>{quote ? `₹${quote.deliveryCharge}` : 'Calculated on confirm'}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || Boolean(quoteError) || settings?.isStoreOpen === false}
                className="r-primary"
                style={{ width: '100%' }}
              >
                {submitting ? 'Placing Order...' : 'Confirm Order'} <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

