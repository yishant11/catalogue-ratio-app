export interface CatalogueProduct {
  /** Stable deterministic identifier derived from Style_Code and Colour */
  id: string;
  styleCode: string;
  styleName: string;
  styleDescription: string;
  brandName: string;
  colorName: string;
  ikColorName: string;
  ikColorCode: string;
  mrp: number;
  currency: string;
  gstTaxSlab: number;
  sizes: string[];
  skuCount: number;
  defaultGrade?: 'A' | 'B' | 'C' | 'D';
  attributes: Record<string, string>;
  rawSampleRow: Record<string, string>;
}

export interface CatalogueMetadata {
  fileName: string;
  uploadedAt: string;
  isSampleDataset: boolean;
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  duplicateSkuRows: number;
  uniqueProductCount: number;
  headers: string[];
  availableAttributes: string[];
  allSizes: string[];
  warnings: string[];
}

export interface ParsedCatalogue {
  metadata: CatalogueMetadata;
  products: CatalogueProduct[];
}
