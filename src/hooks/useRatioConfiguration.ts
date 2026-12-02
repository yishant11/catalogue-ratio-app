import { useCallback, useEffect, useMemo, useState } from 'react';
import { GRADES, type CartItem, type Grade } from '../types/cart';
import type {
  DynamicAttributeGroup,
  GroupGradeRatioMap,
  RatioLevel,
} from '../types/ratio';
import { groupCartItemsByRatioLevel } from '../utils/grouping';
import { generateRatioJson } from '../utils/ratioGenerator';
import { readFromStorage, writeToStorage } from '../utils/storage';
import { validateRatioConfiguration } from '../utils/validation';

const STORAGE_LEVEL_KEY = 'mr_ratio_level_v1';
const STORAGE_MAP_KEY = 'mr_ratio_map_v1';
const STORAGE_ACTIVE_GRADES_ONLY_KEY = 'mr_ratio_active_grades_only_v1';
const STORAGE_SAVED_AT_KEY = 'mr_ratio_saved_at_v1';

export function useRatioConfiguration(cartItems: CartItem[]) {
  const [ratioLevel, setRatioLevel] = useState<RatioLevel>(() =>
    readFromStorage<RatioLevel>(STORAGE_LEVEL_KEY, 'Brick')
  );
  const [ratioMap, setRatioMap] = useState<GroupGradeRatioMap>(() =>
    readFromStorage<GroupGradeRatioMap>(STORAGE_MAP_KEY, {})
  );
  const [onlyActiveGrades, setOnlyActiveGrades] = useState<boolean>(() =>
    readFromStorage<boolean>(STORAGE_ACTIVE_GRADES_ONLY_KEY, true)
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() =>
    readFromStorage<string | null>(STORAGE_SAVED_AT_KEY, null)
  );

  useEffect(() => {
    writeToStorage(STORAGE_LEVEL_KEY, ratioLevel);
  }, [ratioLevel]);

  useEffect(() => {
    writeToStorage(STORAGE_MAP_KEY, ratioMap);
  }, [ratioMap]);

  useEffect(() => {
    writeToStorage(STORAGE_ACTIVE_GRADES_ONLY_KEY, onlyActiveGrades);
  }, [onlyActiveGrades]);

  useEffect(() => {
    writeToStorage(STORAGE_SAVED_AT_KEY, lastSavedAt);
  }, [lastSavedAt]);

  const groups = useMemo<DynamicAttributeGroup[]>(
    () => groupCartItemsByRatioLevel(cartItems, ratioLevel),
    [cartItems, ratioLevel]
  );

  const setSizeRatio = useCallback(
    (groupKey: string, grade: Grade, size: string, value: number) => {
      const sanitized = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
      setRatioMap((prev) => ({
        ...prev,
        [groupKey]: {
          ...(prev[groupKey] ?? {}),
          [grade]: {
            ...(prev[groupKey]?.[grade] ?? {}),
            [size]: sanitized,
          },
        },
      }));
    },
    []
  );

  const resetGroupGrade = useCallback(
    (groupKey: string, grade: Grade, sizes: string[]) => {
      const emptySizes: Record<string, number> = {};
      for (const sz of sizes) {
        emptySizes[sz] = 0;
      }
      setRatioMap((prev) => ({
        ...prev,
        [groupKey]: {
          ...(prev[groupKey] ?? {}),
          [grade]: emptySizes,
        },
      }));
    },
    []
  );

  const resetAllRatios = useCallback(() => {
    setRatioMap({});
    setLastSavedAt(null);
  }, []);

  const jsonOutput = useMemo(
    () => generateRatioJson(groups, ratioMap, { onlyActiveGrades }),
    [groups, ratioMap, onlyActiveGrades]
  );

  const validation = useMemo(
    () =>
      validateRatioConfiguration(groups, ratioMap, (group) =>
        onlyActiveGrades ? group.presentGrades : [...GRADES]
      ),
    [groups, ratioMap, onlyActiveGrades]
  );

  const markSaved = useCallback(() => {
    const timestamp = new Date().toISOString();
    setLastSavedAt(timestamp);
    return timestamp;
  }, []);

  return {
    ratioLevel,
    setRatioLevel,
    ratioMap,
    onlyActiveGrades,
    setOnlyActiveGrades,
    groups,
    jsonOutput,
    validation,
    lastSavedAt,
    setSizeRatio,
    resetGroupGrade,
    resetAllRatios,
    markSaved,
  };
}
