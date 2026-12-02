import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ExploreIndiaPage from './pages/ExploreIndiaPage';
import PlacesToVisitPage from './pages/PlacesToVisitPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import CompareTravelPage from './pages/CompareTravelPage';
import BudgetTripsPage from './pages/BudgetTripsPage';
import TripPlannerPage from './pages/TripPlannerPage';
import SavedTripsPage from './pages/SavedTripsPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExploreIndiaPage />} />
              <Route path="/places" element={<PlacesToVisitPage />} />
              <Route path="/destination/:id" element={<DestinationDetailPage />} />
              <Route path="/compare" element={<CompareTravelPage />} />
              <Route path="/budget-trips" element={<BudgetTripsPage />} />
              <Route path="/planner" element={<TripPlannerPage />} />
              <Route path="/saved" element={<SavedTripsPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
