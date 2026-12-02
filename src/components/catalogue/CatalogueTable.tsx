import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
} from 'lucide-react';
import type { CatalogueProduct } from '../../types/catalogue';
import type { Grade } from '../../types/cart';
import { formatCurrency } from '../../utils/ratioGenerator';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export type SortField = 'styleName' | 'brick' | 'mrp' | 'default';
export type SortDirection = 'asc' | 'desc';

interface CatalogueTableProps {
  products: CatalogueProduct[];
  totalFilteredCount: number;
  page: number;
  pageSize: number;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  selectedIds: Set<string>;
  cartGradesByProductId: Map<string, Grade>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAllVisible: () => void;
  onQuickAddProduct: (product: CatalogueProduct) => void;
  onGoToCart: () => void;
}

export const CatalogueTable: React.FC<CatalogueTableProps> = ({
  products,
  totalFilteredCount,
  page,
  pageSize,
  sortField,
  sortDirection,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  selectedIds,
  cartGradesByProductId,
  onToggleSelect,
  onToggleSelectAllVisible,
  onQuickAddProduct,
  onGoToCart,
}) => {
  const [inspectedProduct, setInspectedProduct] =
    useState<CatalogueProduct | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const allVisibleSelected =
    products.length > 0 && products.every((p) => selectedIds.has(p.id));
  const someVisibleSelected =
    !allVisibleSelected && products.some((p) => selectedIds.has(p.id));

  const startIndex = totalFilteredCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalFilteredCount);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-zinc-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-zinc-900" />
    ) : (
      <ArrowDown className="h-3 w-3 text-zinc-900" />
    );
  };

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="min-w-[1040px] w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someVisibleSelected;
                    }}
                    onChange={onToggleSelectAllVisible}
                    aria-label="Select all visible products"
                    className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange('styleName')}
                    className="inline-flex items-center gap-1 uppercase hover:text-zinc-900"
                  >
                    Style &amp; Product
                    {renderSortIcon('styleName')}
                  </button>
                </th>
                <th className="px-3 py-3">Colour</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSortChange('brick')}
                    className="inline-flex items-center gap-1 uppercase hover:text-zinc-900"
                  >
                    Brick
                    {renderSortIcon('brick')}
                  </button>
                </th>
                <th className="px-3 py-3">Neck</th>
                <th className="px-3 py-3">Sleeve</th>
                <th className="px-3 py-3">Fit</th>
                <th className="px-3 py-3">Available Sizes</th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSortChange('mrp')}
                    className="inline-flex items-center gap-1 uppercase hover:text-zinc-900"
                  >
                    MRP
                    {renderSortIcon('mrp')}
                  </button>
                </th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {products.map((product) => {
                const isSelected = selectedIds.has(product.id);
                const cartGrade = cartGradesByProductId.get(product.id);

                return (
                  <tr
                    key={product.id}
                    onClick={() => onToggleSelect(product.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-indigo-50/50' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <td
                      className="px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(product.id)}
                        aria-label={`Select ${product.styleName} (${product.colorName})`}
                        className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>

                    <td className="px-3 py-3">
                      <div className="font-medium text-zinc-900">
                        {product.styleName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                        <span className="font-mono">{product.styleCode}</span>
                        <span>·</span>
                        <span>{product.brandName}</span>
                        <span>·</span>
                        <span>{product.skuCount} SKUs</span>
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-zinc-300"
                          style={{ backgroundColor: product.ikColorCode }}
                          title={product.ikColorName}
                        />
                        <span className="text-xs font-medium text-zinc-700">
                          {product.colorName}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-xs text-zinc-700">
                      {product.attributes.Category ?? '—'}
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                        {product.attributes.Brick ?? '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">
                      {product.attributes.Neck ?? '—'}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">
                      {product.attributes.Sleeve ?? '—'}
                    </td>
                    <td className="px-3 py-3 text-xs text-zinc-600">
                      {product.attributes.Fit ?? '—'}
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {product.sizes.map((sz) => (
                          <span
                            key={sz}
                            className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-700"
                          >
                            {sz}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right text-xs font-semibold text-zinc-900 tabular-nums">
                      {formatCurrency(product.mrp, product.currency)}
                    </td>

                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectedProduct(product)}
                          title="Inspect all Excel fields"
                          className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        {cartGrade ? (
                          <button
                            type="button"
                            onClick={onGoToCart}
                            title="View in Cart"
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                          >
                            <Check className="h-3 w-3" />
                            Cart · {cartGrade}
                          </button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onQuickAddProduct(product)}
                            leftIcon={<Plus className="h-3 w-3" />}
                          >
                            Add
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-600">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Showing <strong>{startIndex}</strong>–<strong>{endIndex}</strong> of{' '}
              <strong>{totalFilteredCount}</strong> products
            </span>

            <label className="flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="rounded border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-800"
              >
                {[10, 15, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
            >
              Prev
            </Button>
            <span className="px-2 font-medium text-zinc-700 tabular-nums">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={inspectedProduct !== null}
        title={
          inspectedProduct
            ? `${inspectedProduct.styleName} (${inspectedProduct.colorName})`
            : ''
        }
        subtitle={
          inspectedProduct
            ? `Style Code: ${inspectedProduct.styleCode} · ${inspectedProduct.skuCount} SKU row(s)`
            : ''
        }
        onClose={() => setInspectedProduct(null)}
      >
        {inspectedProduct && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(inspectedProduct.rawSampleRow).map(([key, val]) => (
              <div
                key={key}
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2"
              >
                <div className="font-mono text-[10px] font-semibold text-zinc-500 uppercase">
                  {key}
                </div>
                <div className="mt-0.5 text-xs font-medium text-zinc-900">
                  {val}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
};
