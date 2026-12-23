import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/demo/DemoAuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { routes } from './routes';
import DemoBanner from '@/demo/DemoBanner';

const DemoApp: React.FC = () => {
  return (
    <ThemeProvider>
      <DemoBanner />
      {/* Push all content below the 32px demo banner */}
      <div className="pt-7">
        <Router>
          <AuthProvider>
            <Routes>
              {routes.map((route, index) => (
                <Route key={index} path={route.path} element={route.element} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster richColors position="top-right" />
          </AuthProvider>
        </Router>
      </div>
    </ThemeProvider>
  );
};

export default DemoApp;
