import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from './lib/firebase';
import LandingPage from './pages/public/LandingPage';
import ServicesPage from './pages/public/ServicesPage';
import PricingPage from './pages/public/PricingPage';
import BookingPage from './pages/public/BookingPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import ResultsPage from './pages/public/ResultsPage';

import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import LeadManager from './pages/admin/LeadManager';
import PipelineBoard from './pages/admin/PipelineBoard';
import OutreachManager from './pages/admin/OutreachManager';
import ClientManager from './pages/admin/ClientManager';
import OnboardingManager from './pages/admin/OnboardingManager';
import TaskManager from './pages/admin/TaskManager';
import AITeam from './pages/admin/AITeam';
import BookingManager from './pages/admin/BookingManager';
import ActivityFeed from './pages/admin/ActivityFeed';
import ReportCenter from './pages/admin/ReportCenter';
import SettingsManager from './pages/admin/SettingsManager';
import LoginPage from './pages/auth/LoginPage';

import { Toaster } from './components/ui/Toaster';
import { captureAttribution } from './lib/attribution';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-accent">Loading...</div>;
  if (!user) return <Navigate to="/admin/login" />;
  
  return <>{children}</>;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firestore Connection Verified");
  } catch (error) {
    console.error("Firestore connectivity test failed:", error);
  }
}

export default function App() {
  useEffect(() => {
    testConnection();
    captureAttribution();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/results" element={<ResultsPage />} />

          {/* Auth Routes */}
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="leads" element={<LeadManager />} />
            <Route path="pipeline" element={<PipelineBoard />} />
            <Route path="bookings" element={<BookingManager />} />
            <Route path="outreach" element={<OutreachManager />} />
            <Route path="clients" element={<ClientManager />} />
            <Route path="onboarding" element={<OnboardingManager />} />
            <Route path="tasks" element={<TaskManager />} />
            <Route path="ai-team" element={<AITeam />} />
            <Route path="activity" element={<ActivityFeed />} />
            <Route path="reports" element={<ReportCenter />} />
            <Route path="settings" element={<SettingsManager />} />
          </Route>
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}
