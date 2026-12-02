import React from 'react';
import { GRADES, type Grade } from '../../types/cart';

interface GradeSelectorProps {
  value: Grade;
  onChange: (grade: Grade) => void;
  productLabel?: string;
}

const GRADE_STYLES: Record<Grade, string> = {
  A: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  B: 'border-sky-300 bg-sky-50 text-sky-800',
  C: 'border-amber-300 bg-amber-50 text-amber-800',
  D: 'border-violet-300 bg-violet-50 text-violet-800',
};

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  value,
  onChange,
  productLabel,
}) => {
  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5"
      role="group"
      aria-label={
        productLabel ? `Select grade for ${productLabel}` : 'Select grade'
      }
    >
      {GRADES.map((grade) => {
        const isActive = value === grade;
        return (
          <button
            key={grade}
            type="button"
            onClick={() => onChange(grade)}
            className={`min-w-[2rem] rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
              isActive
                ? `border shadow-2xs ${GRADE_STYLES[grade]}`
                : 'border border-transparent text-zinc-500 hover:bg-white hover:text-zinc-900'
            }`}
          >
            {grade}
          </button>
        );
      })}
    </div>
  );
};
