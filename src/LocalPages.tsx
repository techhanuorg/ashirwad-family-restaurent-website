import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, Clock3 } from 'lucide-react';
import { restaurant } from './restaurant-config';
import './restaurant-home.css';

function LocalHeader() {
  return <header className="r-header">
    <Link className="r-policy-brand" to="/">Aashirwad</Link>
    <nav className="r-nav" aria-label="Page navigation">
      <Link to="/menu">Menu</Link><Link to="/visit">Visit</Link><Link to="/faq">FAQs</Link>
      <Link to="/"><ArrowLeft size={16}/> Home</Link>
    </nav>
  </header>;
}

export function VisitPage() {
  return <div className="restaurant-site">
    <LocalHeader/>
    <main className="r-section r-local-page">
      <div className="r-eyebrow"><span/> BAHRAICH, UTTAR PRADESH</div>
      <h1>Visit Aashirwad Family Restaurant</h1>
      <p>Plan a family meal at Aashirwad in Kapoorthala, Bahraich. Find the restaurant address and opening hours below.</p>
      <section><h2>Restaurant address</h2><p><MapPin size={19}/> {restaurant.address}</p>
        <a className="r-primary" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name + ' ' + restaurant.address)}`} target="_blank" rel="noreferrer">Get directions <ArrowRight size={18}/></a>
      </section>
      <section><h2>Opening hours</h2><p><Clock3 size={19}/> Every day, 10:30 AM to 10:30 PM.</p></section>
      <section><h2>Table reservations</h2><p>Use the booking form on the homepage to prepare a WhatsApp request. The restaurant confirms availability.</p>
        <Link className="r-text-link" to="/">Go to homepage <ArrowRight size={18}/></Link>
      </section>
    </main>
  </div>;
}

const questions = [
  ['Where is Aashirwad Family Restaurant in Bahraich?', `The restaurant is at ${restaurant.address}.`],
  ['What are the restaurant opening hours?', 'The listed opening hours are daily from 10:30 AM to 10:30 PM.'],
  ['Can I request a table for a family meal?', 'Yes. Open the booking form on the homepage and send the prepared WhatsApp message. Your reservation is confirmed when the restaurant responds.'],
  ['Where can I see the menu?', 'The menu page lists sample dishes by category. Contact the restaurant to confirm current dishes, prices and availability.'],
  ['आशिर्वाद फैमिली रेस्टोरेंट कहाँ है?', 'यह किसान पीजी कॉलेज के सामने, ब्रह्मनिपुरा, कपूरथला, बहराइच, उत्तर प्रदेश 271801 में है।'],
  ['रेस्टोरेंट का समय क्या है?', 'दिए गए समय के अनुसार रेस्टोरेंट रोज़ सुबह 10:30 बजे से रात 10:30 बजे तक खुलता है।'],
  ['टेबल कैसे बुक करें?', 'होमपेज पर Book a Table चुनें और WhatsApp पर अनुरोध भेजें। बुकिंग की पुष्टि रेस्टोरेंट करेगा।'],
];

export function QuestionsPage() {
  return <div className="restaurant-site">
    <LocalHeader/>
    <main className="r-section r-local-page">
      <div className="r-eyebrow"><span/> VISITOR GUIDE</div>
      <h1>Aashirwad Bahraich FAQs</h1>
      <p>Answers about visiting, opening hours, the menu and table requests.</p>
      {questions.map(([question, answer]) => <section key={question}><h2>{question}</h2><p>{answer}</p></section>)}
      <Link className="r-text-link" to="/menu">Explore the menu <ArrowRight size={18}/></Link>
    </main>
  </div>;
}
