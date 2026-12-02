import React from 'react';
import { Layers } from 'lucide-react';
import { RATIO_LEVEL_OPTIONS, type RatioLevel } from '../../types/ratio';

interface RatioLevelSelectorProps {
  value: RatioLevel;
  onChange: (level: RatioLevel) => void;
  groupCount: number;
}

export const RatioLevelSelector: React.FC<RatioLevelSelectorProps> = ({
  value,
  onChange,
  groupCount,
}) => {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-zinc-600" />
          <h2 className="text-sm font-semibold text-zinc-900">
            Grouping Level
          </h2>
        </div>
        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700 tabular-nums">
          {groupCount} group{groupCount === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {RATIO_LEVEL_OPTIONS.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={isActive}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                isActive
                  ? 'border-zinc-900 bg-zinc-900 text-white shadow-2xs'
                  : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{option.label}</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    isActive ? 'bg-emerald-400' : 'bg-zinc-200'
                  }`}
                />
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isActive ? 'text-zinc-300' : 'text-zinc-500'
                }`}
              >
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
