import React from 'react';
import { Trash2 } from 'lucide-react';
import type { CartItem, Grade } from '../../types/cart';
import type { GroupGradeRatioMap, RatioLevel } from '../../types/ratio';
import { buildGroupDescriptor } from '../../utils/grouping';
import { formatCurrency } from '../../utils/ratioGenerator';
import { GradeSelector } from './GradeSelector';

interface CartTableProps {
  items: CartItem[];
  ratioLevel: RatioLevel;
  ratioMap: GroupGradeRatioMap;
  onGradeChange: (productId: string, grade: Grade) => void;
  onRemoveProduct: (productId: string) => void;
}

export const CartTable: React.FC<CartTableProps> = ({
  items,
  ratioLevel,
  ratioMap,
  onGradeChange,
  onRemoveProduct,
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              <th className="px-4 py-3">Product</th>
              <th className="px-3 py-3">Attributes</th>
              <th className="px-3 py-3">Sizes &amp; Configured Ratio</th>
              <th className="px-3 py-3 text-right">MRP</th>
              <th className="px-3 py-3">Assigned Grade</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-100">
            {items.map((item) => {
              const { product } = item;
              const { groupKey } = buildGroupDescriptor(item, ratioLevel);
              const gradeRatios = ratioMap[groupKey]?.[item.grade];

              return (
                <tr key={item.id} className="hover:bg-zinc-50/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-7 w-7 shrink-0 rounded-lg border border-zinc-200 shadow-inner"
                        style={{ backgroundColor: product.ikColorCode }}
                        title={product.ikColorName}
                      />
                      <div>
                        <div className="font-medium text-zinc-900">
                          {product.styleName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                          <span className="font-mono">{product.styleCode}</span>
                          <span>·</span>
                          <span>{product.colorName}</span>
                          <span>·</span>
                          <span>{product.brandName}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {(['Category', 'Brick', 'Neck', 'Sleeve'] as const).map(
                        (attr) =>
                          product.attributes[attr] && (
                            <span
                              key={attr}
                              className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] text-zinc-700"
                            >
                              <span className="text-zinc-400">{attr}:</span>{' '}
                              {product.attributes[attr]}
                            </span>
                          )
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex max-w-[240px] flex-wrap gap-1">
                      {product.sizes.map((sz) => {
                        const configuredVal = gradeRatios?.[sz];
                        const hasVal = typeof configuredVal === 'number';
                        return (
                          <span
                            key={sz}
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                              hasVal && configuredVal > 0
                                ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                                : 'border-zinc-200 bg-white text-zinc-700'
                            }`}
                          >
                            {sz}
                            {hasVal ? `: ${configuredVal}` : ''}
                          </span>
                        );
                      })}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 text-right text-xs font-semibold text-zinc-900 tabular-nums">
                    {formatCurrency(product.mrp, product.currency)}
                  </td>

                  <td className="px-3 py-3.5">
                    <GradeSelector
                      value={item.grade}
                      productLabel={`${product.styleName} ${product.colorName}`}
                      onChange={(grade) => onGradeChange(product.id, grade)}
                    />
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(product.id)}
                      aria-label={`Remove ${product.styleName} from cart`}
                      className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
