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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-10 w-10 text-slate-600 mb-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <div className="text-slate-600 font-medium">Loading...</div>
        </div>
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-10 w-10 text-slate-600 mb-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <div className="text-slate-600 font-medium">Loading...</div>
        </div>
      </div>
    );
  }

  // If authenticated, redirect to appropriate screen based on role
  if (user) {
    const isAdmin = user.role === 0;
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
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
      className={`flex flex-col items-center justify-center px-3 py-2.5 text-xs font-semibold transition-all duration-200 relative ${
        isActive 
          ? 'text-slate-800' 
          : 'text-gray-500 hover:text-slate-700'
      }`}
    >
      <span className={`text-2xl mb-1 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
        {isActive ? activeIcon : icon}
      </span>
      <span className="mt-0.5">{label}</span>
      {isActive && (
        <span className="absolute top-0 left-1/2 transform -translate-x-1/2 w-10 h-1 bg-slate-800 rounded-full"></span>
      )}
    </Link>
  );
};

const MainTabs = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 0;
  const defaultRoute = isAdmin ? "/admin" : "/dashboard";

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-auto">
        <Routes>
          {isAdmin ? (
            // Admin routes - only Admin and Profile
            <>
              <Route path="/admin" element={<AdminScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/" element={<Navigate to="/admin" replace />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </>
          ) : (
            // Regular user routes
            <>
              <Route path="/dashboard" element={<DashboardScreen />} />
              <Route path="/transactions" element={<TransactionsScreen />} />
              <Route path="/tags" element={<TagsScreen />} />
              <Route path="/sources" element={<SourcesScreen />} />
              <Route path="/reports" element={<ReportsScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </>
          )}
        </Routes>
      </div>
      <nav className="border-t border-gray-200 bg-white shadow-lg">
        <div className="flex justify-around items-center h-20">
          {isAdmin ? (
            // Admin navigation - only Admin and Profile tabs
            <>
              <TabLink
                to="/admin"
                icon={<span className="text-2xl">⚙️</span>}
                activeIcon={<span className="text-2xl">⚙️</span>}
                label="Admin"
              />
              <TabLink
                to="/profile"
                icon={<IoPersonOutline />}
                activeIcon={<IoPerson />}
                label="Profile"
              />
            </>
          ) : (
            // Regular user navigation
            <>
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
            </>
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

