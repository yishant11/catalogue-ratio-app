import { useCallback, useEffect, useState } from 'react';
import type {
  CatalogueMetadata,
  CatalogueProduct,
  ParsedCatalogue,
} from '../types/catalogue';
import { parseExcelCatalogue } from '../utils/excelParser';
import { validateExcelFile } from '../utils/validation';
import {
  readFromStorage,
  removeFromStorage,
  writeToStorage,
} from '../utils/storage';

const STORAGE_META_KEY = 'mr_catalogue_meta_v1';
const STORAGE_PRODUCTS_KEY = 'mr_catalogue_products_v1';
const MAX_CACHED_PRODUCTS_CHARS = 350_000;

export function useCatalogue() {
  const [metadata, setMetadata] = useState<CatalogueMetadata | null>(() =>
    readFromStorage<CatalogueMetadata | null>(STORAGE_META_KEY, null)
  );
  const [products, setProducts] = useState<CatalogueProduct[]>(() =>
    readFromStorage<CatalogueProduct[]>(STORAGE_PRODUCTS_KEY, [])
  );
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const persistParsedCatalogue = useCallback((parsed: ParsedCatalogue) => {
    setMetadata(parsed.metadata);
    setProducts(parsed.products);
    setStorageWarning(null);

    writeToStorage(STORAGE_META_KEY, parsed.metadata);

    const serializedProducts = JSON.stringify(parsed.products);
    if (serializedProducts.length <= MAX_CACHED_PRODUCTS_CHARS) {
      const saved = writeToStorage(STORAGE_PRODUCTS_KEY, parsed.products);
      if (!saved) {
        removeFromStorage(STORAGE_PRODUCTS_KEY);
        setStorageWarning(
          'Catalogue metadata saved, but full product list exceeded browser storage quota.'
        );
      }
    } else {
      removeFromStorage(STORAGE_PRODUCTS_KEY);
      setStorageWarning(
        'Large Excel catalogue loaded in memory; only lightweight metadata is cached in LocalStorage.'
      );
    }
  }, []);

  const loadSampleCatalogue = useCallback(async () => {
    setIsLoading(true);
    setProgress(25);
    setError(null);

    try {
      const response = await fetch('/sample-catalogue.xlsx');
      if (!response.ok) {
        throw new Error(`Unable to fetch sample Excel file (HTTP ${response.status}).`);
      }
      setProgress(60);
      const buffer = await response.arrayBuffer();
      const parsed = parseExcelCatalogue(
        buffer,
        'sample catalogue file.xlsx',
        true
      );
      setProgress(100);
      persistParsedCatalogue(parsed);
      return parsed;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load sample catalogue.';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [persistParsedCatalogue]);

  const uploadExcelFile = useCallback(
    async (file: File) => {
      const validationError = validateExcelFile(file);
      if (validationError) {
        setError(validationError);
        return null;
      }

      setIsLoading(true);
      setProgress(20);
      setError(null);

      try {
        const buffer = await file.arrayBuffer();
        setProgress(65);
        const parsed = parseExcelCatalogue(buffer, file.name, false);
        setProgress(100);
        persistParsedCatalogue(parsed);
        return parsed;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to parse the selected Excel file.';
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [persistParsedCatalogue]
  );

  const clearCatalogue = useCallback(() => {
    setMetadata(null);
    setProducts([]);
    setError(null);
    setProgress(0);
    setStorageWarning(null);
    removeFromStorage(STORAGE_META_KEY);
    removeFromStorage(STORAGE_PRODUCTS_KEY);
  }, []);

  // Rehydrate sample catalogue automatically if metadata indicates sample was active without cached products
  useEffect(() => {
    if (metadata?.isSampleDataset && products.length === 0) {
      void loadSampleCatalogue();
    }
  }, [metadata?.isSampleDataset, products.length, loadSampleCatalogue]);

  return {
    metadata,
    products,
    isLoading,
    progress,
    error,
    storageWarning,
    uploadExcelFile,
    loadSampleCatalogue,
    clearCatalogue,
  };
}
