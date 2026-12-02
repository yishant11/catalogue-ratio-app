import type { CatalogueProduct } from './catalogue';

export const GRADES = ['A', 'B', 'C', 'D'] as const;
export type Grade = (typeof GRADES)[number];

export interface CartItem {
  id: string;
  product: CatalogueProduct;
  grade: Grade;
  addedAt: string;
}

export type GradeCounts = Record<Grade, number>;
