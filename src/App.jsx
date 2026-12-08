import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { ToastProvider } from './context/ToastContext';
import { TimeTrackProvider } from './context/TimeTrackContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import './App.css';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import History from './pages/History';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import PendingApproval from './pages/PendingApproval';
import TeamManagement from './pages/TeamManagement';
import Directory from './pages/Directory';
import BranchDetail from './pages/BranchDetail';

// Guard for protected routes (Dashboard, etc.)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="loading-screen">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user hasn't selected a role, redirect to onboarding
  if (!user.role) {
    return <Navigate to="/onboarding" replace />;
  }

  // If user is not approved, redirect to pending page
  // Note: Supervisors are auto-approved by backend logic
  if (!user.is_approved) {
    return <Navigate to="/pending-approval" replace />;
  }

  return children;
};

// Guard that just requires authentication (no role/approval check)
const AuthRequired = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Guard for Onboarding:
//  - First-time users (no role yet)
//  - Rejected employees (role=employee, is_approved=false) coming back to resubmit
const OnboardingRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const isFirstTime = !user.role;
  const isRejectedEmployee = user.role === 'employee' && !user.is_approved;

  if (!isFirstTime && !isRejectedEmployee) {
    // Approved users go to dashboard; ProtectedRoute handles further redirects
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <ToastProvider>
        <TimeTrackProvider>
          <Router>
            <Routes>
              {/* PUBLIC ROUTES */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* ONBOARDING FLOW */}
              <Route path="/onboarding" element={
                <OnboardingRoute>
                  <Onboarding />
                </OnboardingRoute>
              } />

              {/* Authenticated-only: employee waiting for approval */}
              <Route path="/pending-approval" element={
                <AuthRequired>
                  <PendingApproval />
                </AuthRequired>
              } />

              {/* PROTECTED ROUTES: Wrapped in MainLayout (Sidebar) */}
              <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/history" element={<History />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/team-management" element={<TeamManagement />} />
                <Route path="/directory" element={<Directory />} />
                <Route path="/directory/branches/:publicId" element={<BranchDetail />} />
                {/* Old links and bookmarks */}
                <Route path="/information" element={<Navigate to="/directory" replace />} />

                {/* Default redirect to dashboard */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </Router>
        </TimeTrackProvider>
      </ToastProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}
export default App;
