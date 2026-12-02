import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  ShoppingBag,
  FileSpreadsheet,
  TableProperties,
  UploadCloud,
} from 'lucide-react';
import type { CatalogueMetadata, CatalogueProduct } from '../types/catalogue';
import { GRADES, type CartItem, type Grade } from '../types/cart';
import type { AddToCartResult } from '../hooks/useCart';
import {
  CatalogueFilters,
  type FilterConfig,
} from '../components/catalogue/CatalogueFilters';
import {
  CatalogueTable,
  type SortDirection,
  type SortField,
} from '../components/catalogue/CatalogueTable';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { Select } from '../components/common/Select';

interface ProductCatalogueProps {
  metadata: CatalogueMetadata | null;
  products: CatalogueProduct[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartItems: CartItem[];
  onAddProductsToCart: (
    products: CatalogueProduct[],
    grade: Grade
  ) => AddToCartResult;
  onGoToUpload: () => void;
  onLoadSample: () => void;
  onGoToCart: () => void;
}

const FILTER_PRIORITY_KEYS = ['Category', 'Brick', 'Neck', 'Sleeve'];

export const ProductCatalogue: React.FC<ProductCatalogueProps> = ({
  metadata,
  products,
  searchQuery,
  onSearchChange,
  cartItems,
  onAddProductsToCart,
  onGoToUpload,
  onLoadSample,
  onGoToCart,
}) => {
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [sortField, setSortField] = useState<SortField>('default');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [defaultGrade, setDefaultGrade] = useState<Grade>('A');
  const [feedback, setFeedback] = useState<string | null>(null);

  const cartGradesByProductId = useMemo(() => {
    const map = new Map<string, Grade>();
    for (const item of cartItems) {
      map.set(item.product.id, item.grade);
    }
    return map;
  }, [cartItems]);

  const filterConfigs = useMemo<FilterConfig[]>(() => {
    const keys = metadata?.availableAttributes?.length
      ? FILTER_PRIORITY_KEYS.filter((k) =>
          metadata.availableAttributes.includes(k)
        )
      : FILTER_PRIORITY_KEYS;

    const fallbackKeys =
      keys.length > 0
        ? keys
        : (metadata?.availableAttributes ?? []).slice(0, 4);

    return fallbackKeys
      .map((key) => {
        const options = Array.from(
          new Set(
            products
              .map((p) => p.attributes[key])
              .filter((v): v is string => Boolean(v))
          )
        ).sort();
        return { key, options };
      })
      .filter((cfg) => cfg.options.length > 0);
  }, [metadata?.availableAttributes, products]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((product) => {
      for (const [key, filterVal] of Object.entries(activeFilters)) {
        if (filterVal && filterVal !== 'ALL') {
          if (product.attributes[key] !== filterVal) return false;
        }
      }
      if (!q) return true;
      return (
        product.styleName.toLowerCase().includes(q) ||
        product.styleCode.toLowerCase().includes(q) ||
        product.colorName.toLowerCase().includes(q)
      );
    });

    if (sortField === 'default') return filtered;

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'styleName') {
        cmp = a.styleName.localeCompare(b.styleName);
      } else if (sortField === 'brick') {
        cmp = (a.attributes.Brick ?? '').localeCompare(b.attributes.Brick ?? '');
      } else if (sortField === 'mrp') {
        cmp = a.mrp - b.mrp;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [products, activeFilters, searchQuery, sortField, sortDirection]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, activeFilters, pageSize, sortField, sortDirection]);

  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredAndSortedProducts.slice(start, start + pageSize);
  }, [filteredAndSortedProducts, page, pageSize]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3000);
  };

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<TableProperties className="h-5 w-5" />}
        title={
          metadata
            ? 'Re-upload large catalogue to browse all styles'
            : 'No catalogue imported yet'
        }
        description={
          metadata
            ? `Metadata for "${metadata.fileName}" is saved, but its rows exceeded browser storage limits. Re-upload the Excel file to browse.`
            : 'Upload an Excel (.xlsx / .xls) catalogue file or load the sample dataset to start selecting products.'
        }
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Button
              variant="outline"
              onClick={onLoadSample}
              leftIcon={<FileSpreadsheet className="h-4 w-4 text-zinc-600" />}
            >
              Load Sample File
            </Button>
            <Button
              variant="primary"
              onClick={onGoToUpload}
              leftIcon={<UploadCloud className="h-4 w-4" />}
            >
              Upload Excel File
            </Button>
          </div>
        }
      />
    );
  }

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAllVisible = () => {
    const allVisibleSelected =
      paginatedProducts.length > 0 &&
      paginatedProducts.every((p) => selectedIds.has(p.id));

    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const p of paginatedProducts) {
        if (allVisibleSelected) next.delete(p.id);
        else next.add(p.id);
      }
      return next;
    });
  };

  const handleAddSelected = () => {
    const chosen = products.filter((p) => selectedIds.has(p.id));
    if (chosen.length === 0) return;

    const { addedCount, duplicateCount } = onAddProductsToCart(
      chosen,
      defaultGrade
    );
    setSelectedIds(new Set());

    if (addedCount > 0 && duplicateCount > 0) {
      showToast(
        `Added ${addedCount} style(s) to Cart (${duplicateCount} already in Cart).`
      );
    } else if (addedCount > 0) {
      showToast(`Added ${addedCount} style(s) to Cart.`);
    } else {
      showToast('All selected styles are already in the Cart.');
    }
  };

  const handleQuickAdd = (product: CatalogueProduct) => {
    const appliedGrade = product.defaultGrade ?? defaultGrade;
    const { addedCount } = onAddProductsToCart([product], defaultGrade);
    if (addedCount > 0) {
      showToast(
        `Added "${product.styleName}" to Cart (Grade ${appliedGrade}).`
      );
    }
  };

  return (
    <div className="space-y-4">
      <CatalogueFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterConfigs={filterConfigs}
        activeFilters={activeFilters}
        onFilterChange={(key, value) =>
          setActiveFilters((prev) => ({ ...prev, [key]: value }))
        }
        onResetFilters={() => {
          setActiveFilters({});
          onSearchChange('');
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-zinc-600 tabular-nums">
            <strong className="text-zinc-900">{selectedIds.size}</strong>{' '}
            selected
          </span>

          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
            >
              Clear
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Add with Grade:</span>
            <div className="w-24">
              <Select
                aria-label="Default Grade for added products"
                value={defaultGrade}
                onChange={(e) => setDefaultGrade(e.target.value as Grade)}
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    Grade {g}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            disabled={selectedIds.size === 0}
            onClick={handleAddSelected}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Selected to Cart
          </Button>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onGoToCart}
          leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
        >
          View Cart ({cartItems.length})
        </Button>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {filteredAndSortedProducts.length === 0 ? (
        <EmptyState
          icon={<TableProperties className="h-5 w-5" />}
          title="No matching products"
          description="Try clearing your search query or adjusting the active attribute filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setActiveFilters({});
                onSearchChange('');
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <CatalogueTable
          products={paginatedProducts}
          totalFilteredCount={filteredAndSortedProducts.length}
          page={page}
          pageSize={pageSize}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          selectedIds={selectedIds}
          cartGradesByProductId={cartGradesByProductId}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAllVisible={handleToggleSelectAllVisible}
          onQuickAddProduct={handleQuickAdd}
          onGoToCart={onGoToCart}
        />
      )}
    </div>
  );
};
