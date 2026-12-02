import type { CartItem, Grade } from './cart';

export type RatioLevel =
  | 'Brick'
  | 'Category'
  | 'Brick + Neck'
  | 'Brick + Sleeve';

export const RATIO_LEVEL_OPTIONS: Array<{
  value: RatioLevel;
  label: string;
  description: string;
  attributes: string[];
}> = [
  {
    value: 'Brick',
    label: 'Brick',
    description: 'Group cart products by Brick (e.g., T-Shirts, Shirts, Trousers).',
    attributes: ['Brick'],
  },
  {
    value: 'Category',
    label: 'Category',
    description: 'Group cart products by top-level Category (e.g., Top_Wear, Bottom_Wear).',
    attributes: ['Category'],
  },
  {
    value: 'Brick + Neck',
    label: 'Brick + Neck',
    description: 'Group cart products by combined Brick and Neck attributes.',
    attributes: ['Brick', 'Neck'],
  },
  {
    value: 'Brick + Sleeve',
    label: 'Brick + Sleeve',
    description: 'Group cart products by combined Brick and Sleeve attributes.',
    attributes: ['Brick', 'Sleeve'],
  },
];

export interface RatioAttributeData {
  key: string;
  value: string;
}

export interface RatioSizeValue {
  size: string;
  value: number;
}

export interface RatioOutputItem {
  title: string;
  attribute_data: RatioAttributeData[];
  size: RatioSizeValue[];
  grade: Grade;
}

export interface DynamicAttributeGroup {
  groupKey: string;
  title: string;
  attributeData: RatioAttributeData[];
  products: CartItem[];
  sizes: string[];
  presentGrades: Grade[];
}

/**
 * Map: groupKey -> grade -> size -> non-negative integer ratio
 */
export type GroupGradeRatioMap = Record<
  string,
  Partial<Record<Grade, Record<string, number>>>
>;
