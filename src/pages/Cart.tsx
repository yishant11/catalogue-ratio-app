import React from 'react';
import {
  ArrowRight,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { GRADES, type CartItem, type Grade, type GradeCounts } from '../types/cart';
import type { GroupGradeRatioMap, RatioLevel } from '../types/ratio';
import { CartTable } from '../components/cart/CartTable';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';

interface CartProps {
  items: CartItem[];
  gradeCounts: GradeCounts;
  ratioLevel: RatioLevel;
  ratioMap: GroupGradeRatioMap;
  onGradeChange: (productId: string, grade: Grade) => void;
  onRemoveProduct: (productId: string) => void;
  onClearCart: () => void;
  onBrowseCatalogue: () => void;
  onConfigureRatios: () => void;
}

const GRADE_PILL_STYLES: Record<Grade, string> = {
  A: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  B: 'border-sky-200 bg-sky-50 text-sky-800',
  C: 'border-amber-200 bg-amber-50 text-amber-800',
  D: 'border-violet-200 bg-violet-50 text-violet-800',
};

export const Cart: React.FC<CartProps> = ({
  items,
  gradeCounts,
  ratioLevel,
  ratioMap,
  onGradeChange,
  onRemoveProduct,
  onClearCart,
  onBrowseCatalogue,
  onConfigureRatios,
}) => {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-5 w-5" />}
        title="Cart is empty"
        description="Select products from the Product Catalogue, assign Grades (A, B, C, D), and configure grade-wise size ratios."
        action={
          <Button
            variant="primary"
            onClick={onBrowseCatalogue}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Browse Product Catalogue
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Selected Products ({items.length})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Set or switch Grades (A, B, C, D) for each product before configuring size ratios.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {GRADES.map((grade) => (
              <span
                key={grade}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold tabular-nums ${GRADE_PILL_STYLES[grade]}`}
              >
                Grade {grade}: {gradeCounts[grade]}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={onBrowseCatalogue}>
            Add More Products
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={onClearCart}
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          >
            Clear Cart
          </Button>
          <Button
            variant="primary"
            onClick={onConfigureRatios}
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Configure Ratios
          </Button>
        </div>
      </div>

      <CartTable
        items={items}
        ratioLevel={ratioLevel}
        ratioMap={ratioMap}
        onGradeChange={onGradeChange}
        onRemoveProduct={onRemoveProduct}
      />
    </div>
  );
};
