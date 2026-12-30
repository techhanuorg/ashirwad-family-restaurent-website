import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import './restaurant-home.css';

const policies = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['Information you provide', 'When you request a table or place an order, you may provide your name, phone number, order details and any notes needed to fulfil your request.'],
      ['How requests are handled', 'The restaurant uses these details to respond to requests and prepare orders. If you choose WhatsApp, your message is shared with WhatsApp and the restaurant when you send it.'],
      ['Your choices', 'Contact the restaurant directly to ask about your information or request a correction or deletion.'],
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      ['Menu and availability', 'Dishes and prices may change. Please confirm availability and the final price with the restaurant.'],
      ['Reservations and orders', 'A table request is subject to confirmation by the restaurant. Staff may need to approve an order before preparation begins.'],
      ['Billing', 'Please review your order and the final bill with the restaurant before payment.'],
    ],
  },
  refund: {
    title: 'Refund & Cancellation Policy',
    sections: [
      ['Cancelling an order', 'Contact the restaurant as soon as possible if you need to cancel. Whether cancellation is possible depends on the preparation status.'],
      ['Advance payments', 'If you have paid in advance, contact the restaurant to discuss the applicable cancellation and refund terms before making changes.'],
    ],
  },
};

export function GuestPolicy({ kind }: { kind: keyof typeof policies }) {
  const policy = policies[kind];
  return <div className="restaurant-site">
    <header className="r-header"><Link className="r-policy-brand" to="/">Aashirwad</Link><Link to="/">Back to home</Link></header>
    <main className="r-policy r-section">
      <div className="r-eyebrow"><span/> RESTAURANT INFORMATION</div>
      <h2>{policy.title}</h2>
      {policy.sections.map(([title, text]) => <section key={title}><h3>{title}</h3><p>{text}</p></section>)}
      <p>For questions, contact Aashirwad Family Restaurant, opposite Kisan PG College, Brahmnipura, Kapoorthala, Bahraich.</p>
    </main>
  </div>;
}

export function CookieChoices() {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { setSaved(localStorage.getItem('aashirwad-cookie-choice') !== null); } catch { /* Storage may be unavailable. */ }
  }, []);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(false);
  function save(a: boolean, p: boolean) {
    localStorage.setItem('aashirwad-cookie-choice', JSON.stringify({ essential: true, analytics: a, preferences: p }));
    setAnalytics(a); setPreferences(p); setSaved(true); setManage(false);
  }
  function open() {
    try {
      const choice = JSON.parse(localStorage.getItem('aashirwad-cookie-choice') || '{}');
      setAnalytics(!!choice.analytics); setPreferences(!!choice.preferences);
    } catch { /* Use the default choices. */ }
    setManage(true);
  }
  return <>
    {saved ? <button className="r-cookie-link" onClick={open}>Cookie preferences</button> :
      <aside className="r-cookie-bar" aria-label="Cookie choices">
        <p><b>Cookie preferences</b><span> Essential storage keeps the site working. Choose whether to allow optional categories.</span></p>
        <div><button onClick={() => save(false, false)}>Reject Non-Essential</button><button onClick={open}>Manage Preferences</button><button className="r-cookie-accept" onClick={() => save(true, true)}>Accept All</button></div>
      </aside>}
    {manage && <div className="r-overlay">
      <div className="r-dialog" role="dialog" aria-modal="true" aria-label="Cookie preferences">
        <button className="r-close" aria-label="Close preferences" onClick={() => setManage(false)}><X size={18}/></button>
        <h2>Cookie preferences</h2>
        <div className="r-cookie-options">
          <label><input type="checkbox" checked disabled/> Essential (always on)</label>
          <label><input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)}/> Analytics</label>
          <label><input type="checkbox" checked={preferences} onChange={e => setPreferences(e.target.checked)}/> Preferences</label>
        </div>
        <button className="r-primary" onClick={() => save(analytics, preferences)}>Save choices</button>
      </div>
    </div>}
  </>;
}
