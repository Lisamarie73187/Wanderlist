import { Routes, Route } from 'react-router-dom';
import { GuestTripPage } from './pages/GuestTripPage';
import { DashboardPage } from './pages/DashboardPage';
import { TripPage } from './pages/TripPage';
import { InvitePage } from './pages/InvitePage';
import { StyleguidePage } from './pages/StyleguidePage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<GuestTripPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/invite" element={<InvitePage />} />
      <Route path="/trip/:slug" element={<TripPage />} />
      <Route path="/styleguide" element={<StyleguidePage />} />
    </Routes>
  );
}
