import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import TeamMemberDashboard from './pages/TeamMemberDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import ProjectManagement from './pages/ProjectManagement';

// Protect routes by ensuring user is logged in
const ProtectedLayout = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center space-y-6">
        {/* Premium dual-ring gradient spinner */}
        <div className="relative flex items-center justify-center">
          <div className="animate-dual-ring-lg w-14 h-14" />
          <div className="absolute w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-600/20 border border-indigo-500/30" />
        </div>
        <div className="space-y-1.5 text-center">
          <span className="text-slate-200 text-base font-bold tracking-wide block">Verifying session...</span>
          <span className="text-slate-500 text-xs font-medium block">Authenticating with WorkPulse</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col font-sans">
      <Navbar onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 overflow-y-auto p-8 md:p-10 bg-[#090d16] text-slate-100">
          {children}
        </main>
      </div>
    </div>
  );
};

// Redirect logged-in users away from auth pages
const AuthRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center space-y-5">
        <div className="relative flex items-center justify-center">
          <div className="animate-dual-ring-lg w-12 h-12" />
          <div className="absolute w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-600/20 border border-indigo-500/30" />
        </div>
        <span className="text-slate-400 text-sm font-semibold tracking-wide">Loading...</span>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Component helper to load the dashboard view matching the user's role
const DashboardDispatcher = () => {
  const { user } = useAuth();
  if (user.role === 'Manager') {
    return <ManagerDashboard />;
  }
  return <TeamMemberDashboard />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Auth routes */}
          <Route
            path="/login"
            element={
              <AuthRoute>
                <Login onNavigate={(view) => window.location.href = `/${view}`} />
              </AuthRoute>
            }
          />
          <Route
            path="/register"
            element={
              <AuthRoute>
                <Register onNavigate={(view) => window.location.href = `/${view}`} />
              </AuthRoute>
            }
          />

          {/* Protected Main routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedLayout>
                <DashboardDispatcher />
              </ProtectedLayout>
            }
          />

          <Route
            path="/projects"
            element={
              <ProtectedLayout allowedRoles={['Manager']}>
                <ProjectManagement />
              </ProtectedLayout>
            }
          />

          {/* Root wildcard redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
