import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CatalogueProduct } from '../types/catalogue';
import { GRADES, type CartItem, type Grade, type GradeCounts } from '../types/cart';
import { readFromStorage, writeToStorage } from '../utils/storage';

const STORAGE_CART_KEY = 'mr_cart_items_v1';

export interface AddToCartResult {
  addedCount: number;
  duplicateCount: number;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() =>
    readFromStorage<CartItem[]>(STORAGE_CART_KEY, [])
  );

  useEffect(() => {
    writeToStorage(STORAGE_CART_KEY, items);
  }, [items]);

  const cartProductIds = useMemo(
    () => new Set(items.map((item) => item.product.id)),
    [items]
  );

  const gradeCounts = useMemo<GradeCounts>(() => {
    const counts: GradeCounts = { A: 0, B: 0, C: 0, D: 0 };
    for (const item of items) {
      counts[item.grade] = (counts[item.grade] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const configuredGrades = useMemo<Grade[]>(
    () => GRADES.filter((g) => gradeCounts[g] > 0),
    [gradeCounts]
  );

  const addProducts = useCallback(
    (productsToAdd: CatalogueProduct[], defaultGrade: Grade = 'A'): AddToCartResult => {
      const seen = new Set(items.map((item) => item.product.id));
      let addedCount = 0;
      let duplicateCount = 0;
      const toInsert: CatalogueProduct[] = [];

      for (const product of productsToAdd) {
        if (seen.has(product.id)) {
          duplicateCount += 1;
        } else {
          seen.add(product.id);
          addedCount += 1;
          toInsert.push(product);
        }
      }

      if (toInsert.length > 0) {
        setItems((prev) => {
          const existingIds = new Set(prev.map((item) => item.product.id));
          const now = new Date().toISOString();
          const additions: CartItem[] = [];
          for (const product of toInsert) {
            if (!existingIds.has(product.id)) {
              existingIds.add(product.id);
              additions.push({
                id: product.id,
                product,
                grade: product.defaultGrade ?? defaultGrade,
                addedAt: now,
              });
            }
          }
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      }

      return { addedCount, duplicateCount };
    },
    [items]
  );

  const updateGrade = useCallback((productId: string, grade: Grade) => {
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, grade } : item
      )
    );
  }, []);

  const removeProduct = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    cartProductIds,
    gradeCounts,
    configuredGrades,
    addProducts,
    updateGrade,
    removeProduct,
    clearCart,
  };
}
