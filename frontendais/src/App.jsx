import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ProfileComplete } from './pages/ProfileComplete';
import { UserSkills } from './pages/UserSkills';
import { AdminDashboard } from './pages/AdminDashboard';
import { Interests } from './pages/Interests';
import { OpportunityList } from './pages/OpportunityList';
import { OpportunityDetail } from './pages/OpportunityDetail';
import { VerifyEmail } from './pages/VerifyEmail';
import { OnboardingProfile } from './pages/OnboardingProfile';
import { OnboardingSkills } from './pages/OnboardingSkills';
import { OnboardingPreferences } from './pages/OnboardingPreferences';
import { OnboardingSummary } from './pages/OnboardingSummary';

// Protected Route wrapper
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role?.name !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Guest Route wrapper (redirects to dashboard if already logged in)
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (user) {
    return <Navigate to={user.role?.name === 'Admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        
        {/* Email Verification & 3-Step Onboarding Routes */}
        <Route path="verify-email" element={<ProtectedRoute><VerifyEmail /></ProtectedRoute>} />
        <Route path="onboarding" element={<Navigate to="/onboarding/profile" replace />} />
        <Route path="onboarding/profile" element={<ProtectedRoute><OnboardingProfile /></ProtectedRoute>} />
        <Route path="onboarding/skills" element={<ProtectedRoute><OnboardingSkills /></ProtectedRoute>} />
        <Route path="onboarding/preferences" element={<ProtectedRoute><OnboardingPreferences /></ProtectedRoute>} />
        <Route path="onboarding/summary" element={<ProtectedRoute><OnboardingSummary /></ProtectedRoute>} />

        {/* Opportunity List Routes */}
        <Route path="search" element={<OpportunityList />} />
        <Route path=":category" element={<OpportunityList />} />
        <Route path=":category/:type" element={<OpportunityList />} />
        <Route path="opportunity/:id" element={<ProtectedRoute><OpportunityDetail /></ProtectedRoute>} />

        {/* Guest Routes */}
        <Route path="login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Protected User Routes */}
        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="profile/edit" element={<ProtectedRoute><ProfileComplete /></ProtectedRoute>} />
        <Route path="skills" element={<ProtectedRoute><UserSkills /></ProtectedRoute>} />
        <Route path="interests" element={<ProtectedRoute><Interests /></ProtectedRoute>} />

        {/* Protected Admin Routes */}
        <Route path="admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
