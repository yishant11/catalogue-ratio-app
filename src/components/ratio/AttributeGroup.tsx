import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { GRADES, type Grade } from '../../types/cart';
import type {
  DynamicAttributeGroup,
  GroupGradeRatioMap,
} from '../../types/ratio';
import { GradeRatioEditor } from './GradeRatioEditor';

interface AttributeGroupProps {
  group: DynamicAttributeGroup;
  ratioMap: GroupGradeRatioMap;
  onlyActiveGrades: boolean;
  onChangeValue: (
    groupKey: string,
    grade: Grade,
    size: string,
    value: number
  ) => void;
  onResetGroupGrade: (
    groupKey: string,
    grade: Grade,
    sizes: string[]
  ) => void;
}

export const AttributeGroup: React.FC<AttributeGroupProps> = ({
  group,
  ratioMap,
  onlyActiveGrades,
  onChangeValue,
  onResetGroupGrade,
}) => {
  const [expanded, setExpanded] = useState(true);
  const gradesToDisplay: Grade[] = onlyActiveGrades
    ? group.presentGrades
    : [...GRADES];

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-4 border-b border-zinc-200 bg-zinc-50/80 px-5 py-3.5 text-left transition-colors hover:bg-zinc-100/80"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-zinc-900">
              {group.title}
            </h3>
            {group.attributeData.map((attr) => (
              <span
                key={attr.key}
                className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600"
              >
                <span className="text-zinc-400">{attr.key}:</span> {attr.value}
              </span>
            ))}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-zinc-500">
            <span>
              <strong>{group.products.length}</strong> product
              {group.products.length === 1 ? '' : 's'}
            </span>
            <span>·</span>
            <span>
              Grades in Cart: <strong>{group.presentGrades.join(', ')}</strong>
            </span>
            <span>·</span>
            <span>
              Sizes: <strong>{group.sizes.join(', ')}</strong>
            </span>
          </div>
        </div>

        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-zinc-500" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
        )}
      </button>

      {expanded && (
        <div>
          <div className="flex flex-wrap gap-1.5 border-b border-zinc-100 bg-zinc-50/40 px-5 py-2.5">
            {group.products.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] text-zinc-700"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-zinc-300"
                  style={{ backgroundColor: item.product.ikColorCode }}
                />
                <span className="font-medium">{item.product.styleName}</span>
                <span className="text-zinc-400">({item.product.colorName})</span>
                <span className="rounded bg-zinc-100 px-1 font-bold text-zinc-800">
                  {item.grade}
                </span>
              </span>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/60 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                  <th className="px-4 py-2.5">Grade</th>
                  <th className="px-3 py-2.5">Cart</th>
                  {group.sizes.map((sz) => (
                    <th key={sz} className="px-2 py-2.5 text-center">
                      {sz}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 text-center">Total</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {gradesToDisplay.map((grade) => {
                  const productsInGrade = group.products.filter(
                    (p) => p.grade === grade
                  );
                  const values = ratioMap[group.groupKey]?.[grade] ?? {};

                  return (
                    <GradeRatioEditor
                      key={`${group.groupKey}-${grade}`}
                      groupKey={group.groupKey}
                      groupTitle={group.title}
                      grade={grade}
                      sizes={group.sizes}
                      values={values}
                      productsInGrade={productsInGrade}
                      onChangeValue={(size, val) =>
                        onChangeValue(group.groupKey, grade, size, val)
                      }
                      onResetGrade={() =>
                        onResetGroupGrade(group.groupKey, grade, group.sizes)
                      }
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
