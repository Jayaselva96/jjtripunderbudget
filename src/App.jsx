import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import SplashScreen from './components/SplashScreen';
import UpdateNotice from './components/UpdateNotice';
import AuthGatePage from './pages/AuthGatePage';
import HomePage from './pages/HomePage';
import ExploreIndiaPage from './pages/ExploreIndiaPage';
import PlacesToVisitPage from './pages/PlacesToVisitPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import CompareTravelPage from './pages/CompareTravelPage';
import BudgetTripsPage from './pages/BudgetTripsPage';
import TripPlannerPage from './pages/TripPlannerPage';
import SavedTripsPage from './pages/SavedTripsPage';
import PrivacyPage from './pages/PrivacyPage';
import DeleteAccountPage from './pages/DeleteAccountPage';
import SettingsPage from './pages/SettingsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import BikeRentalsPage from './pages/BikeRentalsPage';
import LehLadakhPage from './pages/LehLadakhPage';
import TripChatbot from './components/TripChatbot';
import { isAdminAuthenticated } from './utils/storage';
import { isNativePlatform } from './utils/native';

function ProtectedAdminRoute({ children }) {
  return isAdminAuthenticated() ? children : <Navigate to="/admin/login" replace />;
}

function AppLifecycle() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    if (!isNativePlatform()) return undefined;
    let listenerHandle = null;
    import('@capacitor/app')
      .then(({ App: CapApp }) => {
        return CapApp.addListener('backButton', ({ canGoBack }) => {
          if (pathname !== '/' && (canGoBack || window.history.length > 1)) {
            navigate(-1);
          } else {
            CapApp.exitApp();
          }
        });
      })
      .then((handle) => {
        listenerHandle = handle;
      })
      .catch(() => {});

    return () => {
      if (listenerHandle?.remove) listenerHandle.remove();
    };
  }, [pathname, navigate]);

  return null;
}

function AppContent() {
  const { user } = useApp();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const isPublicLegalRoute = pathname === '/privacy' || pathname === '/delete-account';

  // Require users to create an account or sign in before exploring
  // (Legal Privacy Policy & Account Deletion remain accessible anytime for Play Store compliance)
  if (!user && !isAdminRoute && !isPublicLegalRoute) {
    return <AuthGatePage />;
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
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
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
      <TripChatbot />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <AppLifecycle />
          <SplashScreen />
          <UpdateNotice />
          <AppContent />
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
