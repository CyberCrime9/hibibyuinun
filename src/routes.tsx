import type { ReactNode } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardOverview from './pages/dashboard/DashboardOverview';
import CasesPage from './pages/dashboard/CasesPage';
import KycPage from './pages/dashboard/KycPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCases from './pages/admin/AdminCases';
import AdminKyc from './pages/admin/AdminKyc';
import AdminSettingsPage from './pages/admin/AdminSettings';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  // Public
  { name: 'Home',             path: '/',                   element: <HomePage />,         public: true },
  { name: 'Login',            path: '/login',              element: <LoginPage />,        public: true },
  { name: 'Register',         path: '/register',           element: <RegisterPage />,     public: true },
  { name: 'Forgot Password',  path: '/forgot-password',    element: <ForgotPasswordPage />, public: true },
  // User Dashboard
  { name: 'Dashboard',        path: '/dashboard',             element: <DashboardOverview /> },
  { name: 'Cases',            path: '/dashboard/cases',       element: <CasesPage /> },
  { name: 'Verification',     path: '/dashboard/kyc',         element: <KycPage /> },
  { name: 'Notifications',    path: '/dashboard/notifications', element: <NotificationsPage /> },
  // Admin
  { name: 'Admin Overview',   path: '/admin',              element: <AdminOverview /> },
  { name: 'Admin Users',      path: '/admin/users',        element: <AdminUsers /> },
  { name: 'Admin Cases',      path: '/admin/cases',        element: <AdminCases /> },
  { name: 'Admin KYC',        path: '/admin/kyc',          element: <AdminKyc /> },
  { name: 'Admin Settings',   path: '/admin/settings',     element: <AdminSettingsPage /> },
];
