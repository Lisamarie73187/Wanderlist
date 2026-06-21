import { Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { TripPage } from './pages/TripPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/trip/:slug" element={<TripPage />} />
    </Routes>
  );
}
