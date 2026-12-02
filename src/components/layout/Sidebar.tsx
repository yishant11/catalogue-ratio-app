import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  TableProperties,
  ShoppingBag,
  SlidersHorizontal,
  Layers,
  X,
  FileSpreadsheet,
} from 'lucide-react';

export type NavPage =
  | 'overview'
  | 'upload'
  | 'catalogue'
  | 'cart'
  | 'ratio';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  activeDatasetName: string | null;
  cartCount: number;
  productCount: number;
  ratioConfigured: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Catalogue', icon: UploadCloud },
  { id: 'catalogue', label: 'Product Catalogue', icon: TableProperties },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
  { id: 'ratio', label: 'Ratio Configuration', icon: SlidersHorizontal },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  activeDatasetName,
  cartCount,
  productCount,
  ratioConfigured,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight text-zinc-900">
                MerchRatio
              </div>
              <div className="text-[11px] text-zinc-500">
                Assortment Planner
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 py-4">
          <div className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            Menu
          </div>
          <nav className="space-y-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-2xs'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? 'text-white' : 'text-zinc-400'
                      }`}
                    />
                    {item.label}
                  </span>

                  {item.id === 'catalogue' && productCount > 0 && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {productCount}
                    </span>
                  )}

                  {item.id === 'cart' && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : cartCount > 0
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      {cartCount}
                    </span>
                  )}

                  {item.id === 'ratio' && ratioConfigured && (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive ? 'bg-emerald-400' : 'bg-emerald-500'
                      }`}
                      title="Ratios configured"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-zinc-200 p-3">
        <button
          type="button"
          onClick={() => handleSelect('upload')}
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-100"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-800">
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="truncate">
              {activeDatasetName ?? 'No catalogue loaded'}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-zinc-500">
            {productCount > 0
              ? `${productCount} styles ready · Switch file`
              : 'Click to import Excel file'}
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-zinc-200 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 h-full w-64 border-r border-zinc-200 shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
