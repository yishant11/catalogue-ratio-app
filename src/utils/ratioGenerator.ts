import { GRADES, type Grade } from '../types/cart';
import type {
  DynamicAttributeGroup,
  GroupGradeRatioMap,
  RatioOutputItem,
} from '../types/ratio';

export interface RatioGenerationOptions {
  /** When true, emit only grades that appear on cart items in each group; when false, emit all A-D */
  onlyActiveGrades: boolean;
}

export function generateRatioJson(
  groups: DynamicAttributeGroup[],
  ratioMap: GroupGradeRatioMap,
  options: RatioGenerationOptions = { onlyActiveGrades: true }
): RatioOutputItem[] {
  const output: RatioOutputItem[] = [];

  for (const group of groups) {
    const gradesToEmit: Grade[] = options.onlyActiveGrades
      ? group.presentGrades
      : [...GRADES];

    for (const grade of gradesToEmit) {
      const gradeValues = ratioMap[group.groupKey]?.[grade] ?? {};
      output.push({
        title: group.title,
        attribute_data: group.attributeData.map((attr) => ({
          key: attr.key,
          value: attr.value,
        })),
        size: group.sizes.map((size) => ({
          size,
          value: Number.isFinite(gradeValues[size]) ? gradeValues[size] : 0,
        })),
        grade,
      });
    }
  }

  return output;
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
