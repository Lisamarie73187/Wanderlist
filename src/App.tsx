import { Routes, Route } from 'react-router-dom';
import { GuestTripPage } from './pages/GuestTripPage';
import { DashboardPage } from './pages/DashboardPage';
import { TripPage } from './pages/TripPage';
import { InvitePage } from './pages/InvitePage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<GuestTripPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/invite" element={<InvitePage />} />
      <Route path="/trip/:slug" element={<TripPage />} />
    </Routes>
  );
}
