import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { CartItem, Grade } from '../../types/cart';
import { sanitizeRatioInput } from '../../utils/validation';

interface GradeRatioEditorProps {
  groupKey: string;
  groupTitle: string;
  grade: Grade;
  sizes: string[];
  values: Record<string, number>;
  productsInGrade: CartItem[];
  onChangeValue: (size: string, value: number) => void;
  onResetGrade: () => void;
}

const GRADE_PILL: Record<Grade, string> = {
  A: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  B: 'border-sky-200 bg-sky-50 text-sky-800',
  C: 'border-amber-200 bg-amber-50 text-amber-800',
  D: 'border-violet-200 bg-violet-50 text-violet-800',
};

export const GradeRatioEditor: React.FC<GradeRatioEditorProps> = ({
  groupKey,
  groupTitle,
  grade,
  sizes,
  values,
  productsInGrade,
  onChangeValue,
  onResetGrade,
}) => {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const gradeTotal = sizes.reduce((sum, sz) => sum + (values[sz] ?? 0), 0);
  const availableSizesInGrade = new Set(
    productsInGrade.flatMap((item) => item.product.sizes)
  );

  const handleInput = (size: string, raw: string) => {
    const result = sanitizeRatioInput(raw);
    if (!result.valid) {
      setFieldErrors((prev) => ({
        ...prev,
        [size]: result.error ?? 'Invalid ratio',
      }));
      return;
    }
    setFieldErrors((prev) => {
      if (!(size in prev)) return prev;
      const next = { ...prev };
      delete next[size];
      return next;
    });
    onChangeValue(size, result.value);
  };

  const errorList = Object.entries(fieldErrors);

  return (
    <>
      <tr className="hover:bg-zinc-50/60">
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold ${GRADE_PILL[grade]}`}
          >
            Grade {grade}
          </span>
        </td>

        <td className="px-3 py-3 text-xs text-zinc-500 tabular-nums">
          {productsInGrade.length} item{productsInGrade.length === 1 ? '' : 's'}
        </td>

        {sizes.map((size) => {
          const val = values[size] ?? 0;
          const hasProductsWithSize =
            productsInGrade.length === 0 || availableSizesInGrade.has(size);
          const errorMsg = fieldErrors[size];

          return (
            <td key={`${groupKey}-${grade}-${size}`} className="px-2 py-2.5">
              <div className="flex flex-col items-center">
                <input
                  id={`ratio-${groupKey}-${grade}-${size}`}
                  type="number"
                  min={0}
                  step={1}
                  value={val}
                  aria-label={`${groupTitle} Grade ${grade} size ${size}`}
                  title={
                    !hasProductsWithSize
                      ? `No Grade ${grade} item in this group carries size ${size}`
                      : `${groupTitle} · Grade ${grade} · ${size}`
                  }
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleInput(size, e.target.value)}
                  className={`h-9 w-16 rounded-lg border px-2 text-center text-sm font-semibold tabular-nums transition-colors focus:outline-none ${
                    errorMsg
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : hasProductsWithSize
                        ? 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 focus:border-indigo-500'
                        : 'border-dashed border-zinc-200 bg-zinc-50 text-zinc-400 focus:border-zinc-400 focus:bg-white focus:text-zinc-900'
                  }`}
                />
                {!hasProductsWithSize && (
                  <span className="mt-0.5 text-[10px] text-zinc-400">N/A</span>
                )}
              </div>
            </td>
          );
        })}

        <td className="px-3 py-3 text-center text-sm font-semibold text-zinc-900 tabular-nums">
          {gradeTotal}
        </td>

        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={() => {
              setFieldErrors({});
              onResetGrade();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </td>
      </tr>

      {errorList.length > 0 && (
        <tr className="bg-rose-50/60">
          <td colSpan={sizes.length + 4} className="px-4 py-1.5 text-xs text-rose-700">
            {errorList.map(([sz, msg]) => `${sz}: ${msg}`).join(' · ')}
          </td>
        </tr>
      )}
    </>
  );
};
