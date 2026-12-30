import { useEffect, useState, type FormEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Menu,
  Navigation,
  ShoppingBag,
  Tag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import './restaurant-home.css';
import { CookieChoices } from './GuestPolicies';
import { useLiveMenu } from './lib/useLiveMenu';

const REAL_EXTERIOR_SRC = '/restaurant/aashirvad-family-restaurant-kapoorthala-bahraich-restaurants-f0Tklkd6vs_2.avif';
const REAL_INTERIOR_SRC = '/restaurant/images_2.jpg';

const DEFAULT_GALLERY = [
  { src: REAL_EXTERIOR_SRC, fallback: '/restaurant/hero.webp', title: 'Aashirwad Bahraich Exterior' },
  { src: REAL_INTERIOR_SRC, fallback: '/restaurant/interior.webp', title: 'AC Family Dining Hall' },
  { src: '/restaurant/curry.webp', fallback: '/restaurant/curry.webp', title: 'From the Tandoor & Kitchen' },
];

function Emblem({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 70" fill="none" aria-hidden="true">
      <path d="M5 63V29C5 17 18 9 32 3c14 6 27 14 27 26v34H5Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 59V30c0-10 10-17 22-22 12 5 22 12 22 22v29H10Z" stroke="currentColor" strokeWidth="1" />
      <path d="M19 51 31.5 22 45 51M24 42h16M16 54h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28 17l4-4 4 4-4 4-4-4Z" fill="currentColor" />
    </svg>
  );
}

export function RestaurantHome() {
  const { categories, offers, media, settings } = useLiveMenu();
  const [mobileNav, setMobileNav] = useState(false);
  const [booking, setBooking] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [booked, setBooked] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState('2');

  useEffect(() => {
    if (!selectedCatId && categories.length > 0) {
      setSelectedCatId(categories[0].id);
    }
  }, [categories, selectedCatId]);

  // Smooth 60fps scroll parallax variable --py
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--scroll-py', `${Math.min(40, window.scrollY * 0.06)}px`);
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const heroMedia = media.find((m) => m.section === 'HERO' || m.section === 'EXTERIOR');
  const interiorMedia = media.find((m) => m.section === 'INTERIOR');
  const dynamicGallery =
    media.length > 0
      ? media.map((m) => ({ src: m.imageUrl, fallback: '/restaurant/hero.webp', title: m.title }))
      : DEFAULT_GALLERY;

  useEffect(() => {
    if (!booking && galleryIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBooking(false);
        setGalleryIndex(null);
      }
      if (galleryIndex !== null && e.key === 'ArrowRight') setGalleryIndex((galleryIndex + 1) % dynamicGallery.length);
      if (galleryIndex !== null && e.key === 'ArrowLeft')
        setGalleryIndex((galleryIndex + dynamicGallery.length - 1) % dynamicGallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [booking, galleryIndex, dynamicGallery.length]);

  const nav = [
    ['Our Story', '#story'],
    ['Menu', '/menu'],
    ['Order Online', '/order'],
    ['Gallery', '#gallery'],
    ['Visit Us', '/visit'],
  ];
  const address = settings?.address || 'Opposite Kisan PG College, Brahmnipura, Kapoorthala, Bahraich - 271801, UP';
  const timings = settings?.timingsLabel || '10:30 AM – 10:30 PM';
  const waPhone = (settings?.whatsappNumber || '').replace(/\D/g, '');
  const activeCat = categories.find((c) => c.id === selectedCatId) || categories[0];
  const topOffers = offers.filter((o) => o.placement === 'TOP_BAR' || o.placement === 'HERO_POPUP' || o.placement === 'ALL');

  function tilt(e: PointerEvent<HTMLElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -6}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 6}deg`);
  }

  function resetTilt(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  }

  function openBooking() {
    setBooked(false);
    setBooking(true);
    setMobileNav(false);
  }

  function sendBooking(e: FormEvent) {
    e.preventDefault();
    if (!waPhone) {
      setBooked(true);
      return;
    }
    const message = `Hello Aashirwad, I would like to request a table for ${guests} guests on ${date} at ${time}. Name: ${name}.`;
    window.open(`https://wa.me/91${waPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setBooked(true);
  }

  return (
    <div className="restaurant-site">
      {(settings?.announcementText || topOffers.length > 0) && (
        <div style={{ background: '#38251a', color: '#fff6e5', textAlign: 'center', padding: '9px 16px', fontSize: 12, fontWeight: 600 }}>
          {settings?.announcementText ||
            `${topOffers[0].title}${topOffers[0].discountText ? ` — ${topOffers[0].discountText}` : ''} (Use Code: ${topOffers[0].code})`}
        </div>
      )}

      <header className="r-header">
        <a className="r-brand" href="#" aria-label="Aashirwad home">
          <Emblem className="r-emblem" />
          <span>
            <strong>Aashirwad</strong>
            <small>THE FAMILY RESTAURANT</small>
          </span>
        </a>
        <nav className={`r-nav ${mobileNav ? 'is-open' : ''}`} aria-label="Main navigation">
          {nav.map(([label, href]) =>
            href.startsWith('/') ? (
              <Link key={href} to={href} onClick={() => setMobileNav(false)}>
                {label}
              </Link>
            ) : (
              <a key={href} href={href} onClick={() => setMobileNav(false)}>
                {label}
              </a>
            )
          )}
          <button className="r-mobile-book" onClick={openBooking}>
            Book a Table <ArrowRight size={17} />
          </button>
        </nav>
        <button className="r-header-book" onClick={openBooking}>
          Book a Table <ArrowRight size={17} />
        </button>
        <button
          className="r-menu-toggle"
          aria-label={mobileNav ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNav}
          onClick={() => setMobileNav(!mobileNav)}
        >
          {mobileNav ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="r-hero">
          <div className="r-hero-copy">
            <div className="r-eyebrow">
              <span /> FAMILY RESTAURANT IN BAHRAICH
            </div>
            <h1>
              A taste of
              <br />
              <em>tradition.</em>
            </h1>
            <p>
              Gather around the table for comforting North Indian flavours, family favourites, and a warm Bahraich welcome.
            </p>
            <div className="r-actions">
              <Link className="r-primary" to="/order">
                <ShoppingBag size={18} /> Order Online <ArrowRight size={18} />
              </Link>
              <button className="r-secondary" onClick={openBooking}>
                <CalendarDays size={18} /> Reserve a Table
              </button>
            </div>
            {topOffers.length > 0 && (
              <div style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, background: '#efe2cc', border: '1px solid var(--gold)', fontSize: 12, fontWeight: 700 }}>
                <Tag size={14} color="#a66b25" /> {topOffers[0].title} • Code: {topOffers[0].code}
              </div>
            )}
            <a className="r-scroll" href="#story">
              <span>
                <ArrowDown size={16} />
              </span>{' '}
              Discover our story
            </a>
          </div>
          <div className="r-hero-art" onPointerMove={tilt} onPointerLeave={resetTilt}>
            <div className="r-art-pattern" />
            <div className="r-photo-frame r-parallax-hero">
              <img
                src={heroMedia?.imageUrl || REAL_EXTERIOR_SRC}
                onError={(e) => {
                  e.currentTarget.src = '/restaurant/hero.webp';
                }}
                alt="Aashirwad Family Restaurant Bahraich exterior"
                loading="eager"
              />
            </div>
            <div className="r-seal" aria-hidden="true">
              <span>✦</span>
              <b>
                Family
                <br />
                Table
              </b>
              <small>✦ ✦ ✦</small>
            </div>
            <div className="r-photo-caption">
              <span /> KAPOORTHALA, BAHRAICH
            </div>
          </div>
        </section>

        <div className="r-info">
          <a href="#visit">
            <MapPin />
            <span>
              <small>FIND US IN</small>
              <b>Bahraich, Uttar Pradesh</b>
            </span>
          </a>
          <div>
            <Clock3 />
            <span>
              <small>{settings?.isStoreOpen === false ? 'CURRENTLY CLOSED' : 'OPEN DAILY'}</small>
              <b>{timings}</b>
            </span>
          </div>
          <button onClick={openBooking}>
            <UtensilsCrossed />
            <span>
              <small>COME TOGETHER</small>
              <b>AC Family Dining</b>
            </span>
          </button>
        </div>

        <section className="r-section r-menu-section" id="menu">
          <div className="r-section-heading">
            <div>
              <div className="r-eyebrow">
                <span /> FROM OUR KITCHEN
              </div>
              <h2>Explore the menu</h2>
            </div>
            <Link className="r-text-link" to="/order">
              Order &amp; View Live Prices <ArrowRight size={18} />
            </Link>
          </div>
          <div className="r-categories">
            {categories.slice(0, 5).map((c) => (
              <button
                key={c.id}
                className={`r-category ${activeCat?.id === c.id ? 'selected' : ''}`}
                onClick={() => setSelectedCatId(c.id)}
                aria-pressed={activeCat?.id === c.id}
              >
                <img src="/restaurant/hero.webp" alt="" loading="lazy" />
                <span>
                  <strong>{c.name}</strong>
                  <small>{c.items.length} dishes</small>
                </span>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
          <div className="r-items">
            <h3>{activeCat?.name || 'Menu'}</h3>
            {(activeCat?.items || []).slice(0, 8).map((dish) => (
              <div key={dish.id}>
                <b>{dish.name}</b>
                <span>
                  <b>₹{dish.offerPrice || dish.basePrice}</b>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="r-story r-section" id="story">
          <div className="r-story-image r-tilt-card" onPointerMove={tilt} onPointerLeave={resetTilt}>
            <img
              src={interiorMedia?.imageUrl || REAL_INTERIOR_SRC}
              onError={(e) => {
                e.currentTarget.src = '/restaurant/interior.webp';
              }}
              alt="Aashirwad AC family dining hall"
              loading="lazy"
            />
          </div>
          <div>
            <div className="r-eyebrow">
              <span /> OUR STORY
            </div>
            <h2>Made for sharing.</h2>
            <p>
              At Aashirwad, the table is a place for family, conversation, and food made with care. Join us for a relaxed meal opposite Kisan PG College in Bahraich.
            </p>
            <button className="r-secondary" onClick={openBooking}>
              Plan your visit <ArrowRight size={18} />
            </button>
          </div>
        </section>

        <section className="r-section" id="gallery">
          <div className="r-section-heading">
            <div>
              <div className="r-eyebrow">
                <span /> PHOTO GALLERY
              </div>
              <h2>Food &amp; ambience</h2>
            </div>
          </div>
          <div className="r-gallery">
            {dynamicGallery.map((item, index) => (
              <button
                key={`${item.src}-${index}`}
                className="r-tilt-card"
                onPointerMove={tilt}
                onPointerLeave={resetTilt}
                onClick={() => setGalleryIndex(index)}
                aria-label={`View ${item.title}`}
              >
                <img
                  src={item.src}
                  onError={(e) => {
                    e.currentTarget.src = item.fallback;
                  }}
                  alt={item.title}
                  loading="lazy"
                />
                <span>
                  {item.title} <ArrowRight size={17} />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="r-visit r-section" id="visit">
          <div className="r-eyebrow">
            <span /> VISIT US
          </div>
          <h2>Find our table</h2>
          <p>
            <MapPin size={19} /> {address}
          </p>
          <a
            className="r-primary"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            target="_blank"
            rel="noreferrer"
          >
            <Navigation size={18} /> Get directions
          </a>
          <p>
            <Link className="r-text-link" to="/visit">
              Restaurant hours and location <ArrowRight size={18} />
            </Link>
          </p>
        </section>

        <section className="r-section r-faq-preview">
          <div className="r-eyebrow">
            <span /> VISITOR QUESTIONS
          </div>
          <h2>Frequently asked questions</h2>
          <p>Looking for Aashirwad Family Restaurant in Bahraich? Find our address, opening hours and table booking information.</p>
          <Link className="r-text-link" to="/faq">
            Read visitor questions <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <footer className="r-footer">
        <span>© Aashirwad Family Restaurant</span>
        <div>
          <Link to="/order">Order Online</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/visit">Visit</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/refund-policy">Refund Policy</Link>
        </div>
      </footer>
      <CookieChoices />

      {galleryIndex !== null && (
        <div className="r-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setGalleryIndex(null); }}>
          <div className="r-lightbox" role="dialog" aria-modal="true" aria-label={dynamicGallery[galleryIndex].title}>
            <button className="r-close" aria-label="Close photo" onClick={() => setGalleryIndex(null)}>
              <X size={20} />
            </button>
            <img
              src={dynamicGallery[galleryIndex].src}
              onError={(e) => {
                e.currentTarget.src = dynamicGallery[galleryIndex].fallback;
              }}
              alt={dynamicGallery[galleryIndex].title}
            />
            <div>
              <button onClick={() => setGalleryIndex((galleryIndex + dynamicGallery.length - 1) % dynamicGallery.length)}>
                Previous
              </button>
              <strong>{dynamicGallery[galleryIndex].title}</strong>
              <button onClick={() => setGalleryIndex((galleryIndex + 1) % dynamicGallery.length)}>Next</button>
            </div>
          </div>
        </div>
      )}

      {booking && (
        <div className="r-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setBooking(false); }}>
          <div className="r-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title">
            <button className="r-close" aria-label="Close booking" onClick={() => setBooking(false)}>
              <X size={20} />
            </button>
            {booked ? (
              <>
                <Check size={28} />
                <h2 id="booking-title">Request prepared</h2>
                <p>
                  {waPhone
                    ? 'Send the message in WhatsApp to request your table. The restaurant will confirm availability.'
                    : 'Please configure the restaurant WhatsApp number in POS Admin -> Settings -> Website Controls to send instant bookings.'}
                </p>
                <button className="r-primary" onClick={() => setBooking(false)}>
                  Done
                </button>
              </>
            ) : (
              <form onSubmit={sendBooking}>
                <div className="r-eyebrow">
                  <span /> RESERVATIONS
                </div>
                <h2 id="booking-title">Book a table</h2>
                <p>Send a reservation request to the restaurant on WhatsApp.</p>
                <label>
                  Your name
                  <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <div className="r-form-row">
                  <label>
                    Date
                    <input type="date" required min={new Date().toLocaleDateString('en-CA')} value={date} onChange={(e) => setDate(e.target.value)} />
                  </label>
                  <label>
                    Time
                    <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
                  </label>
                </div>
                <label>
                  Guests
                  <select value={guests} onChange={(e) => setGuests(e.target.value)}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                </label>
                <button className="r-primary" type="submit">
                  Request on WhatsApp <ArrowRight size={18} />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
