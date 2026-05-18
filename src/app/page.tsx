'use client';

import { CalendarMain } from '@/components/calendar-main';
import { Sidebar } from '@/components/sidebar';
import { QuickAddModal } from '@/components/quick-add-modal';
import { useAppStore } from '@/lib/store';
import { PanelLeftClose, PanelLeft } from 'lucide-react';

export default function Home() {
  const sidebarVisible = useAppStore(state => state.sidebarVisible);
  const toggleSidebar = useAppStore(state => state.toggleSidebar);

  return (
    <div className="flex h-screen bg-gray-100">
      {sidebarVisible && <Sidebar />}
      <main className="flex-1 overflow-hidden relative">
        {/* Sidebar toggle button - aligned with time column */}
        <button
          onClick={toggleSidebar}
          className="absolute top-4 left-5 z-0 p-1.5 hover:bg-gray-100 rounded transition-colors"
          title={sidebarVisible ? '隐藏侧边栏' : '显示侧边栏'}
        >
          {sidebarVisible ? (
            <PanelLeftClose className="h-4 w-4 text-gray-600" />
          ) : (
            <PanelLeft className="h-4 w-4 text-gray-600" />
          )}
        </button>
        <CalendarMain />
      </main>
      <QuickAddModal />
    </div>
  );
}
