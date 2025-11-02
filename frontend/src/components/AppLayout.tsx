'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import CoPilot from './CoPilot';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [coPilotOpen, setCoPilotOpen] = useState(false);
  const pathname = usePathname();

  // Determine if we should show the sidebar and co-pilot
  const isLandingPage = pathname === '/';
  const isOnboardingPage = pathname.startsWith('/onboarding');
  const showNavigation = !isLandingPage && !isOnboardingPage;

  // Get page context for co-pilot
  const getPageContext = () => {
    const pathSegments = pathname.split('/').filter(Boolean);
    const page = pathSegments[0] || 'dashboard';
    
    return {
      page,
      data: {
        currentPath: pathname,
        timestamp: new Date().toISOString()
      },
      actions: getPageActions(page)
    };
  };

  const getPageActions = (page: string) => {
    switch (page) {
      case 'alerts':
        return ['Create Alert Rule', 'Bulk Acknowledge', 'Generate Report'];
      case 'devices':
        return ['Add Device', 'Run Health Check', 'Generate Maintenance Script'];
      case 'tickets':
        return ['Create Ticket', 'Bulk Update', 'Generate Response Template'];
      case 'scripts':
        return ['New Script', 'Test Script', 'Deploy to Devices'];
      default:
        return ['Get Help', 'Generate Report', 'Quick Action'];
    }
  };

  // Handle responsive sidebar behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!showNavigation) {
    // For landing page and onboarding, render without navigation
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <Sidebar 
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div 
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
      >
        {children}
      </div>

      {/* Co-Pilot */}
      <CoPilot
        isOpen={coPilotOpen}
        onToggle={() => setCoPilotOpen(!coPilotOpen)}
        pageContext={getPageContext()}
      />
    </div>
  );
}
