import { Routes, Route, Navigate } from 'react-router-dom';
import { RestaurantHome } from './RestaurantHome';
import { GuestPolicy } from './GuestPolicies';
import { MenuPage } from './MenuPage';
import { TrackOrderPage } from './TrackOrderPage';
import { VisitPage, QuestionsPage } from './LocalPages';
import { PageHead } from './PageHead';

export function AppRoutes() {
  return <><PageHead/><Routes>
    <Route path="/" element={<RestaurantHome />}/>
    <Route path="/menu" element={<MenuPage />}/>
    <Route path="/order" element={<MenuPage />}/>
    <Route path="/track/:trackingToken" element={<TrackOrderPage />}/>
    <Route path="/visit" element={<VisitPage />}/>
    <Route path="/faq" element={<QuestionsPage />}/>
    <Route path="/privacy-policy" element={<GuestPolicy kind="privacy"/>}/>
    <Route path="/terms" element={<GuestPolicy kind="terms"/>}/>
    <Route path="/refund-policy" element={<GuestPolicy kind="refund"/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></>;
}
