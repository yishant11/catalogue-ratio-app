import React, { useMemo } from 'react';
import {
  ArrowRight,
  Database,
  Layers,
  Package,
  ShoppingBag,
  SlidersHorizontal,
  FileSpreadsheet,
  UploadCloud,
} from 'lucide-react';
import type { CatalogueMetadata, CatalogueProduct } from '../types/catalogue';
import { GRADES, type CartItem, type Grade, type GradeCounts } from '../types/cart';
import type { DynamicAttributeGroup, RatioLevel } from '../types/ratio';
import type { NavPage } from '../components/layout/Sidebar';
import { Button } from '../components/common/Button';

interface DashboardProps {
  metadata: CatalogueMetadata | null;
  products: CatalogueProduct[];
  cartItems: CartItem[];
  gradeCounts: GradeCounts;
  configuredGrades: Grade[];
  ratioLevel: RatioLevel;
  groups: DynamicAttributeGroup[];
  hasNonZeroRatios: boolean;
  lastSavedAt: string | null;
  onNavigate: (page: NavPage) => void;
  onLoadSample: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  metadata,
  products,
  cartItems,
  gradeCounts,
  configuredGrades,
  ratioLevel,
  groups,
  hasNonZeroRatios,
  lastSavedAt,
  onNavigate,
  onLoadSample,
}) => {
  const brickDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const brick = p.attributes.Brick || p.attributes.Category || 'Other';
      counts.set(brick, (counts.get(brick) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [products]);

  const ratioStatusText = useMemo(() => {
    if (cartItems.length === 0) return 'No cart items';
    if (lastSavedAt && hasNonZeroRatios) {
      return `Saved (${groups.length} group${groups.length === 1 ? '' : 's'})`;
    }
    if (hasNonZeroRatios) {
      return `In progress (${groups.length})`;
    }
    return 'Not set';
  }, [cartItems.length, lastSavedAt, hasNonZeroRatios, groups.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Merchandising Summary
          </h2>
          <p className="mt-0.5 text-sm text-zinc-500">
            {metadata
              ? `${metadata.fileName} · ${metadata.uniqueProductCount} styles across ${metadata.allSizes.length} sizes`
              : 'Import an Excel catalogue to select styles and set grade-wise size ratios.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!metadata && (
            <Button
              variant="outline"
              onClick={onLoadSample}
              leftIcon={<FileSpreadsheet className="h-4 w-4 text-zinc-600" />}
            >
              Load Sample Catalogue
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => onNavigate(metadata ? 'catalogue' : 'upload')}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {metadata ? 'Open Catalogue' : 'Upload Excel'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Catalogue Records"
          value={String(metadata?.totalRows ?? 0)}
          subtext={
            metadata
              ? `${metadata.successfulRows} valid SKU rows`
              : 'No file uploaded'
          }
          icon={<Database className="h-4 w-4 text-zinc-400" />}
          onClick={() => onNavigate('upload')}
        />
        <MetricCard
          label="Unique Styles"
          value={String(metadata?.uniqueProductCount ?? products.length)}
          subtext={
            metadata
              ? `${metadata.allSizes.length} size codes`
              : 'Grouped by style & colour'
          }
          icon={<Package className="h-4 w-4 text-zinc-500" />}
          onClick={() => onNavigate('catalogue')}
        />
        <MetricCard
          label="Cart Selection"
          value={String(cartItems.length)}
          subtext="Selected products"
          icon={<ShoppingBag className="h-4 w-4 text-zinc-500" />}
          onClick={() => onNavigate('cart')}
        />
        <MetricCard
          label="Assigned Grades"
          value={
            configuredGrades.length > 0 ? configuredGrades.join(', ') : 'None'
          }
          subtext="Active in Cart"
          icon={<Layers className="h-4 w-4 text-zinc-500" />}
          onClick={() => onNavigate('cart')}
        />
        <MetricCard
          label="Ratio Status"
          value={ratioStatusText}
          subtext={`Level: ${ratioLevel}`}
          icon={<SlidersHorizontal className="h-4 w-4 text-zinc-500" />}
          onClick={() => onNavigate('ratio')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900">
              Styles by Brick
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('catalogue')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </button>
          </div>

          {brickDistribution.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-200 py-8 text-center">
              <UploadCloud className="h-6 w-6 text-zinc-400" />
              <p className="mt-2 text-xs text-zinc-500">
                Upload an Excel catalogue to see Brick distribution.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {brickDistribution.map(([brick, count]) => {
                const pct =
                  products.length > 0
                    ? Math.round((count / products.length) * 100)
                    : 0;
                return (
                  <div key={brick}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-800">{brick}</span>
                      <span className="text-zinc-500 tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-zinc-800"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900">
              Cart Breakdown by Grade
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Open Cart →
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {GRADES.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => onNavigate('cart')}
                className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-100"
              >
                <div className="text-xs font-medium text-zinc-500">
                  Grade {grade}
                </div>
                <div className="mt-1 text-xl font-semibold text-zinc-900 tabular-nums">
                  {gradeCounts[grade]}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
            <div className="text-xs text-zinc-500">
              {groups.length > 0
                ? `${groups.length} active group${groups.length === 1 ? '' : 's'} under "${ratioLevel}"`
                : 'Select products in the catalogue to begin ratio setup.'}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate(cartItems.length > 0 ? 'ratio' : 'catalogue')}
            >
              {cartItems.length > 0 ? 'Configure Ratios' : 'Select Products'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
  onClick: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-xl border border-zinc-200 bg-white p-4 text-left shadow-2xs transition-colors hover:border-zinc-300 hover:bg-zinc-50/50"
  >
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-zinc-500">{label}</span>
      {icon}
    </div>
    <div className="mt-2 truncate text-xl font-semibold tracking-tight text-zinc-900 tabular-nums">
      {value}
    </div>
    <div className="mt-0.5 truncate text-xs text-zinc-500">{subtext}</div>
  </button>
);
