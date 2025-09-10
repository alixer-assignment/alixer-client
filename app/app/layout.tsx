"use client";

import { useState } from "react";
import ProtectedLayout from "@/components/ProtectedLayout";
import Sidebar from "@/components/Sidebar";
import TopNavigation from "@/components/TopNavigation";
import { Sheet, SheetOverlay, SheetContent } from "@/components/ui/sheet";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ProtectedLayout>
      <div className="h-screen flex flex-col bg-slate-50">
        {/* Top Navigation */}
        <TopNavigation 
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Sidebar */}
          <Sidebar />

          {/* Mobile Sidebar Sheet */}
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetOverlay />
            <SheetContent>
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </SheetContent>
          </Sheet>

          {/* Main Panel */}
          <main className="flex-1 overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}
