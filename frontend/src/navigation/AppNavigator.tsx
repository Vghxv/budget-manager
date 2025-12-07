import React from 'react';
import { BrowserRouter, MemoryRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import {
  IoHome,
  IoHomeOutline,
  IoList,
  IoListOutline,
  IoPricetag,
  IoPricetagOutline,
  IoCard,
  IoCardOutline,
  IoStatsChart,
  IoStatsChartOutline,
  IoPerson,
  IoPersonOutline,
} from 'react-icons/io5';
import { useAuth } from '../context/AuthContext';
import {
  LoginScreen,
  RegistrationScreen,
  DashboardScreen,
  TransactionsScreen,
  TagsScreen,
  SourcesScreen,
  ReportsScreen,
  ProfileScreen,
  AdminScreen,
} from '../screens';

// ProtectedRoute component to handle authentication
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// PublicRoute component to redirect authenticated users away from login
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  // If authenticated, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const TabLink: React.FC<{ to: string; icon: React.ReactNode; activeIcon: React.ReactNode; label: string }> = ({
  to,
  icon,
  activeIcon,
  label,
}) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`flex flex-col items-center justify-center px-4 py-2 text-sm font-medium transition-colors ${
        isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      <span className="text-2xl">{isActive ? activeIcon : icon}</span>
      <span className="mt-1">{label}</span>
    </Link>
  );
};

const MainTabs = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 0;

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/dashboard" element={<DashboardScreen />} />
          <Route path="/transactions" element={<TransactionsScreen />} />
          <Route path="/tags" element={<TagsScreen />} />
          <Route path="/sources" element={<SourcesScreen />} />
          <Route path="/reports" element={<ReportsScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          {isAdmin && <Route path="/admin" element={<AdminScreen />} />}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
      <nav className="border-t border-gray-200 bg-white">
        <div className="flex justify-around items-center h-16">
          <TabLink
            to="/dashboard"
            icon={<IoHomeOutline />}
            activeIcon={<IoHome />}
            label="Dashboard"
          />
          <TabLink
            to="/transactions"
            icon={<IoListOutline />}
            activeIcon={<IoList />}
            label="Transactions"
          />
          <TabLink
            to="/tags"
            icon={<IoPricetagOutline />}
            activeIcon={<IoPricetag />}
            label="Tags"
          />
          <TabLink
            to="/sources"
            icon={<IoCardOutline />}
            activeIcon={<IoCard />}
            label="Sources"
          />
          <TabLink
            to="/reports"
            icon={<IoStatsChartOutline />}
            activeIcon={<IoStatsChart />}
            label="Reports"
          />
          <TabLink
            to="/profile"
            icon={<IoPersonOutline />}
            activeIcon={<IoPerson />}
            label="Profile"
          />
          {isAdmin && (
            <TabLink
              to="/admin"
              icon={<span className="text-2xl">⚙️</span>}
              activeIcon={<span className="text-2xl">⚙️</span>}
              label="Admin"
            />
          )}
        </div>
      </nav>
    </div>
  );
};

export const AppNavigator = () => {
  // Use MemoryRouter in test environment for better test compatibility
  const isTest = process.env.NODE_ENV === 'test';
  
  const routes = (
    <Routes>
      {/* Public routes - redirects to dashboard if already logged in */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginScreen />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegistrationScreen />
          </PublicRoute>
        }
      />
      
      {/* Protected routes - require authentication */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainTabs />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
  
  if (isTest) {
    return <MemoryRouter initialEntries={['/']}>{routes}</MemoryRouter>;
  }
  
  return <BrowserRouter>{routes}</BrowserRouter>;
};

