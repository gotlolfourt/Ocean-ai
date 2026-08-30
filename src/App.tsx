import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/common/ToastContainer';
import { DemoControlWidget } from './components/common/DemoControlWidget';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { DetectionsPage } from './pages/DetectionsPage';
import { DetectionDetailPage } from './pages/DetectionDetailPage';
import { HotspotsPage } from './pages/HotspotsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CleanupPage } from './pages/CleanupPage';
import { CleanupDetailPage } from './pages/CleanupDetailPage';
import { DevicesPage } from './pages/DevicesPage';
import { DataUploadPage } from './pages/DataUploadPage';
import { AiModelsPage } from './pages/AiModelsPage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminPage } from './pages/AdminPage';
import { SettingsPage } from './pages/SettingsPage';

const AppContent: React.FC = () => {
  const { currentPath } = useApp();

  const renderRoute = () => {
    if (currentPath === '/') return <LandingPage />;
    if (currentPath === '/login') return <LoginPage />;
    if (currentPath === '/dashboard') return <DashboardPage />;
    if (currentPath === '/monitoring') return <LiveMonitoringPage />;
    if (currentPath === '/detections') return <DetectionsPage />;
    if (currentPath.startsWith('/detections/')) return <DetectionDetailPage />;
    if (currentPath === '/hotspots') return <HotspotsPage />;
    if (currentPath === '/analytics') return <AnalyticsPage />;
    if (currentPath === '/cleanup' || currentPath.startsWith('/cleanup/create')) return <CleanupPage />;
    if (currentPath.startsWith('/cleanup/')) return <CleanupDetailPage />;
    if (currentPath === '/devices') return <DevicesPage />;
    if (currentPath === '/data') return <DataUploadPage />;
    if (currentPath === '/ai-models') return <AiModelsPage />;
    if (currentPath === '/reports') return <ReportsPage />;
    if (currentPath === '/admin') return <AdminPage />;
    if (currentPath === '/settings') return <SettingsPage />;

    // Fallback to Dashboard
    return <DashboardPage />;
  };

  const isPublicPage = currentPath === '/' || currentPath === '/login';

  if (isPublicPage) {
    return (
      <div className="min-h-screen bg-[#F4F4F2] text-[#1C1C1B] font-sans selection:bg-neutral-300 selection:text-neutral-900">
        <ToastContainer />
        {renderRoute()}
        <DemoControlWidget />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#1C1C1B] flex flex-col font-sans selection:bg-neutral-300 selection:text-neutral-900">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto bg-[#F4F4F2] relative pb-16">
          {renderRoute()}
        </main>
      </div>

      {/* Floating Global Overlays */}
      <ToastContainer />
      <DemoControlWidget />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
