import React from 'react';
import { Menu, Search, FileSpreadsheet, User } from 'lucide-react';
import type { NavPage } from './Sidebar';

interface HeaderProps {
  activePage: NavPage;
  activeDatasetName: string | null;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onOpenMobileMenu: () => void;
  onNavigateUpload: () => void;
}

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  upload: 'Upload Catalogue',
  catalogue: 'Product Catalogue',
  cart: 'Cart',
  ratio: 'Ratio Configuration',
};

export const Header: React.FC<HeaderProps> = ({
  activePage,
  activeDatasetName,
  globalSearch,
  onGlobalSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  onNavigateUpload,
}) => {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <h1 className="text-sm font-semibold text-zinc-900 sm:text-base">
            {PAGE_TITLES[activePage]}
          </h1>
          <span className="hidden h-4 w-px bg-zinc-200 sm:inline-block" />
          <button
            type="button"
            onClick={onNavigateUpload}
            title="Manage uploaded Excel file"
            className="hidden items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-zinc-400" />
            <span className="max-w-[200px] truncate font-medium">
              {activeDatasetName ?? 'No catalogue loaded'}
            </span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="relative hidden w-64 md:block"
        >
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search style name or code..."
            aria-label="Global catalogue search"
            className="h-8 w-full rounded-lg border border-zinc-200 bg-zinc-50 pr-3 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 text-zinc-700">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="hidden text-left leading-tight sm:block">
            <div className="text-xs font-medium text-zinc-800">Buyer</div>
            <div className="text-[10px] text-zinc-500">Main Store</div>
          </div>
        </div>
      </div>
    </header>
  );
};
