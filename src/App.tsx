import React from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route 
} from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Pages
import Home from './pages/Home';
import HotelList from './pages/HotelList';
import HotelDetails from './pages/HotelDetails';
import GerantDashboard from './pages/GerantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateHotel from './pages/CreateHotel';
import EditHotel from './pages/EditHotel';
import ManageRooms from './pages/ManageRooms';
import Profile from './pages/Profile';
import Invoice from './pages/Invoice';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import ErrorBoundary from './components/common/ErrorBoundary';
import { ScrollToTop } from './components/common/ScrollToTop';
import MyReservations from './pages/MyReservations';
import Favorites from './pages/Favorites';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminPerformance from './pages/admin/AdminPerformance';
import AdminReservations from './pages/admin/AdminReservations';
import AdminFinances from './pages/admin/AdminFinances';
import AdminHotels from './pages/admin/AdminHotels';
import AdminPartners from './pages/admin/AdminPartners';
import AdminPartnerDetail from './pages/admin/AdminPartnerDetail';
import AdminRoles from './pages/admin/AdminRoles';
import AdminConfig from './pages/admin/AdminConfig';

// Gerant Pages
import GerantOverview from './pages/gerant/GerantOverview';
import GerantAnalytics from './pages/gerant/GerantAnalytics';
import GerantReservations from './pages/gerant/GerantReservations';
import GerantFinances from './pages/gerant/GerantFinances';
import GerantHotels from './pages/gerant/GerantHotels';
import GerantCommunication from './pages/gerant/GerantCommunication';

import { Toaster } from 'react-hot-toast';

import { AnimatePresence, motion } from 'motion/react';
import { Navigate, useLocation } from 'react-router-dom';


const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.15, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

const AppContent: React.FC = () => {
  const location = useLocation();

  return (
    <DashboardLayout>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hotels" element={<HotelList />} />
        <Route path="/hotels/:id" element={<HotelDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route 
          path="/gerant/setup" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <CreateHotel />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/gerant/hotels/:hotelId/rooms" 
          element={
            <ProtectedRoute allowedRoles={['gerant', 'admin']}>
              <ManageRooms />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/gerant/hotels/:hotelId/edit" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <EditHotel />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/my-reservations" 
          element={
            <ProtectedRoute>
              <MyReservations />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/favorites" 
          element={
            <ProtectedRoute>
              <Favorites />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/invoice/:reservationId" 
          element={
            <ProtectedRoute>
              <Invoice />
            </ProtectedRoute>
          } 
        />
        
        {/* Gérant Routes */}
        <Route 
          path="/gerant/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantOverview />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/gerant/dashboard/analytics" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantAnalytics />
            </ProtectedRoute>
          } 
        />
         <Route 
          path="/gerant/dashboard/reservations" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantReservations />
            </ProtectedRoute>
          } 
        />
         <Route 
          path="/gerant/dashboard/finances" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantFinances />
            </ProtectedRoute>
          } 
        />
         <Route 
          path="/gerant/dashboard/hotels" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantHotels />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/gerant/dashboard/communication" 
          element={
            <ProtectedRoute allowedRoles={['gerant']}>
              <GerantCommunication />
            </ProtectedRoute>
          } 
        />

        {/* Admin Routes */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminOverview />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/performance" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPerformance />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/reservations" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminReservations />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/finances" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminFinances />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/hotels" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminHotels />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/partenaires" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPartners />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/partenaires/:userId" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPartnerDetail />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/roles" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminRoles />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard/config" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminConfig />
            </ProtectedRoute>
          } 
        />

        {/* 404 & Redirects */}
        <Route path="/reservations" element={<Navigate to="/my-reservations" replace />} />
        <Route path="*" element={<div className="p-20 text-center text-slate-500 font-medium">404 - Page non trouvée</div>} />
      </Routes>
    </DashboardLayout>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
