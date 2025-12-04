import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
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
  DashboardScreen,
  TransactionsScreen,
  TagsScreen,
  SourcesScreen,
  ReportsScreen,
  ProfileScreen,
  AdminScreen,
} from '../screens';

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
            <Link
              to="/admin"
              className={`flex flex-col items-center justify-center px-4 py-2 text-sm font-medium transition-colors ${
                window.location.pathname === '/admin' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="text-2xl">⚙️</span>
              <span className="mt-1">Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
};

export const AppNavigator = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
          <Route path="*" element={<LoginScreen />} />
        ) : (
          <Route path="*" element={<MainTabs />} />
        )}
      </Routes>
    </BrowserRouter>
  );
};

