import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  ArrowRight,
  Code2,
} from 'lucide-react';
import type { Grade } from '../types/cart';
import type {
  DynamicAttributeGroup,
  GroupGradeRatioMap,
  RatioLevel,
  RatioOutputItem,
} from '../types/ratio';
import type { RatioValidationResult } from '../utils/validation';
import { RatioLevelSelector } from '../components/ratio/RatioLevelSelector';
import { AttributeGroup } from '../components/ratio/AttributeGroup';
import { JsonPreview } from '../components/ratio/JsonPreview';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';

interface RatioConfigurationProps {
  cartCount: number;
  ratioLevel: RatioLevel;
  onChangeRatioLevel: (level: RatioLevel) => void;
  groups: DynamicAttributeGroup[];
  ratioMap: GroupGradeRatioMap;
  onlyActiveGrades: boolean;
  onToggleOnlyActiveGrades: (value: boolean) => void;
  jsonOutput: RatioOutputItem[];
  validation: RatioValidationResult;
  lastSavedAt: string | null;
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
  onResetAll: () => void;
  onSaveConfiguration: () => void;
  onGoToCart: () => void;
}

export const RatioConfiguration: React.FC<RatioConfigurationProps> = ({
  cartCount,
  ratioLevel,
  onChangeRatioLevel,
  groups,
  ratioMap,
  onlyActiveGrades,
  onToggleOnlyActiveGrades,
  jsonOutput,
  validation,
  lastSavedAt,
  onChangeValue,
  onResetGroupGrade,
  onResetAll,
  onSaveConfiguration,
  onGoToCart,
}) => {
  const [savedToast, setSavedToast] = useState(false);

  if (cartCount === 0) {
    return (
      <EmptyState
        icon={<SlidersHorizontal className="h-5 w-5" />}
        title="No products in Cart"
        description="Add products to your Cart and assign Grades (A, B, C, D) first to configure size-wise ratios."
        action={
          <Button
            variant="primary"
            onClick={onGoToCart}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Go to Cart
          </Button>
        }
      />
    );
  }

  const handleSave = () => {
    onSaveConfiguration();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  const scrollToJson = () => {
    document
      .getElementById('ratio-json-preview')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      <RatioLevelSelector
        value={ratioLevel}
        onChange={onChangeRatioLevel}
        groupCount={groups.length}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-3 shadow-2xs">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
          <input
            type="checkbox"
            checked={!onlyActiveGrades}
            onChange={(e) => onToggleOnlyActiveGrades(!e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          Include all grades (A, B, C, D) for every group
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={scrollToJson}
            leftIcon={<Code2 className="h-3.5 w-3.5" />}
          >
            View JSON ({jsonOutput.length})
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onResetAll}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Reset All
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={<Save className="h-3.5 w-3.5" />}
          >
            Save Configuration
          </Button>
        </div>
      </div>

      {savedToast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Ratio configuration saved for level <strong>{ratioLevel}</strong>.
          </span>
        </div>
      )}

      <div className="space-y-4">
        {groups.map((group) => (
          <AttributeGroup
            key={group.groupKey}
            group={group}
            ratioMap={ratioMap}
            onlyActiveGrades={onlyActiveGrades}
            onChangeValue={onChangeValue}
            onResetGroupGrade={onResetGroupGrade}
          />
        ))}
      </div>

      <JsonPreview
        data={jsonOutput}
        validation={validation}
        onSaveConfiguration={onSaveConfiguration}
        lastSavedAt={lastSavedAt}
      />
    </div>
  );
};
