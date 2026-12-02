import type { Grade } from '../types/cart';
import type { DynamicAttributeGroup, GroupGradeRatioMap } from '../types/ratio';

const ALLOWED_EXCEL_EXTENSIONS = ['.xlsx', '.xls'];

export function validateExcelFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_EXCEL_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasAllowedExtension) {
    return 'Invalid file type. Please upload an Excel spreadsheet (.xlsx or .xls).';
  }
  if (file.size === 0) {
    return 'The selected file is empty (0 bytes).';
  }
  const maxBytes = 25 * 1024 * 1024;
  if (file.size > maxBytes) {
    return 'File exceeds the 25 MB browser processing limit.';
  }
  return null;
}

export function sanitizeRatioInput(raw: string): {
  valid: boolean;
  value: number;
  error?: string;
} {
  if (raw.trim() === '') {
    return { valid: true, value: 0 };
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    return { valid: false, value: 0, error: 'Ratio must be a valid number.' };
  }
  if (parsed < 0) {
    return {
      valid: false,
      value: 0,
      error: 'Ratio values cannot be negative.',
    };
  }
  if (!Number.isInteger(parsed)) {
    return {
      valid: false,
      value: Math.floor(parsed),
      error: 'Ratio values must be whole numbers.',
    };
  }
  return { valid: true, value: parsed };
}

export interface RatioValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateRatioConfiguration(
  groups: DynamicAttributeGroup[],
  ratioMap: GroupGradeRatioMap,
  gradesScope: (group: DynamicAttributeGroup) => Grade[]
): RatioValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (groups.length === 0) {
    errors.push('No attribute groups available. Add products to the Cart first.');
    return { isValid: false, errors, warnings };
  }

  let hasAnyNonZeroRatio = false;

  for (const group of groups) {
    const grades = gradesScope(group);
    for (const grade of grades) {
      const gradeValues = ratioMap[group.groupKey]?.[grade] ?? {};
      let gradeSum = 0;

      for (const sz of group.sizes) {
        const val = gradeValues[sz] ?? 0;
        if (!Number.isFinite(val) || val < 0) {
          errors.push(
            `Invalid ratio value for ${group.title} (Grade ${grade}, Size ${sz}).`
          );
        }
        gradeSum += val;
      }

      if (gradeSum > 0) {
        hasAnyNonZeroRatio = true;
      } else if (group.presentGrades.includes(grade)) {
        warnings.push(
          `${group.title} — Grade ${grade} currently has an all-zero ratio.`
        );
      }
    }
  }

  if (!hasAnyNonZeroRatio) {
    warnings.push(
      'All configured ratios are currently 0. Enter at least one positive size ratio before exporting.'
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
