import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import BikeRentalsPage from './pages/BikeRentalsPage';
import LehLadakhPage from './pages/LehLadakhPage';
import TripChatbot from './components/TripChatbot';
import { isAdminAuthenticated } from './utils/storage';

function ProtectedAdminRoute({ children }) {
  return isAdminAuthenticated() ? children : <Navigate to="/admin/login" replace />;
}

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
              <Route path="/bike-rentals" element={<BikeRentalsPage />} />
              <Route path="/leh-ladakh" element={<LehLadakhPage />} />
              <Route path="/saved" element={<SavedTripsPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminDashboardPage />
                  </ProtectedAdminRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
          <TripChatbot />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
