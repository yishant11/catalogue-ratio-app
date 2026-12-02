import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar, type NavPage } from './Sidebar';

interface DashboardLayoutProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  activeDatasetName: string | null;
  cartCount: number;
  productCount: number;
  ratioConfigured: boolean;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activePage,
  onNavigate,
  activeDatasetName,
  cartCount,
  productCount,
  ratioConfigured,
  globalSearch,
  onGlobalSearchChange,
  onSearchSubmit,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        activeDatasetName={activeDatasetName}
        cartCount={cartCount}
        productCount={productCount}
        ratioConfigured={ratioConfigured}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          activeDatasetName={activeDatasetName}
          globalSearch={globalSearch}
          onGlobalSearchChange={onGlobalSearchChange}
          onSearchSubmit={onSearchSubmit}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNavigateUpload={() => onNavigate('upload')}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
