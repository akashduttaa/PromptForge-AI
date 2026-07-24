import { useState } from 'react';
import { Sidebar } from '../components/dashboard/sidebar';
import { DashboardHeader } from '../components/dashboard/header';
import { BlueprintGenerator } from '../components/blueprint/generator';
import { AnimatedBackground } from '../components/ui/animated-bg';

export function NewBlueprintPage() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar-open');
      if (saved !== null) return JSON.parse(saved);
      return window.innerWidth >= 1024;
    }
    return false;
  });

  const handleToggleSidebar = (value: boolean) => {
    setSidebarOpen(value);
    localStorage.setItem('sidebar-open', JSON.stringify(value));
  };

  return (
    <div className="min-h-screen bg-background">
      <AnimatedBackground />
      <div className="flex">
        <Sidebar open={sidebarOpen} onClose={() => handleToggleSidebar(false)} />

        <div className="flex-1 flex flex-col min-h-screen">
          <DashboardHeader onMenuClick={() => handleToggleSidebar(!sidebarOpen)} title="New Blueprint" />

          <main className="flex-1 p-4 lg:p-6 overflow-hidden">
            <div className="max-w-7xl mx-auto h-full">
              <BlueprintGenerator />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
