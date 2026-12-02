import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

// Route-level code splitting. Pages use named exports, so map each to `default` for lazy().
const GuestTripPage = lazy(() => import('./pages/GuestTripPage').then((m) => ({ default: m.GuestTripPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const TripPage = lazy(() => import('./pages/TripPage').then((m) => ({ default: m.TripPage })));
const InvitePage = lazy(() => import('./pages/InvitePage').then((m) => ({ default: m.InvitePage })));
const StyleguidePage = lazy(() => import('./pages/StyleguidePage').then((m) => ({ default: m.StyleguidePage })));

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<GuestTripPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/invite" element={<InvitePage />} />
        <Route path="/trip/:slug" element={<TripPage />} />
        <Route path="/styleguide" element={<StyleguidePage />} />
      </Routes>
    </Suspense>
  );
}
