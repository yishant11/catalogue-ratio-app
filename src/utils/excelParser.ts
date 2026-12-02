import * as XLSX from 'xlsx';
import type {
  CatalogueMetadata,
  CatalogueProduct,
  ParsedCatalogue,
} from '../types/catalogue';

const APPAREL_SIZE_ORDER: Record<string, number> = {
  XXXS: 1,
  XXS: 2,
  XS: 3,
  S: 4,
  M: 5,
  L: 6,
  XL: 7,
  XXL: 8,
  '2XL': 8.5,
  XXXL: 9,
  '3XL': 9,
  '4XL': 10,
  '5XL': 11,
  '6XL': 12,
  FS: 99,
  'FREE SIZE': 99,
};

const KNOWN_ATTRIBUTE_KEYS = [
  'Category',
  'Brick',
  'Neck',
  'Sleeve',
  'Collar',
  'Pattern',
  'Fit',
  'Occasion',
  'Segment',
  'Department',
  'Vertical',
  'Fabric_Construction',
  'Style_Type',
  'Weather',
];

function sizeSortRank(size: string): [number, number, string] {
  const upper = size.trim().toUpperCase();
  if (upper in APPAREL_SIZE_ORDER) {
    return [0, APPAREL_SIZE_ORDER[upper], upper];
  }
  const numericPrefix = upper.match(/^(\d+(?:\.\d+)?)/);
  if (numericPrefix) {
    return [1, parseFloat(numericPrefix[1]), upper];
  }
  return [2, 0, upper];
}

export function sortSizes(sizes: Iterable<string>): string[] {
  const unique = Array.from(
    new Set(
      Array.from(sizes)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
  return unique.sort((a, b) => {
    const [typeA, numA, strA] = sizeSortRank(a);
    const [typeB, numB, strB] = sizeSortRank(b);
    if (typeA !== typeB) return typeA - typeB;
    if (numA !== numB) return numA - numB;
    return strA.localeCompare(strB);
  });
}

function buildHeaderLookup(headers: string[]): Map<string, string> {
  const lookup = new Map<string, string>();
  for (const header of headers) {
    lookup.set(header.toLowerCase().replace(/[\s_-]+/g, ''), header);
  }
  return lookup;
}

function readCell(
  row: Record<string, unknown>,
  headerLookup: Map<string, string>,
  ...candidates: string[]
): string {
  for (const candidate of candidates) {
    if (candidate in row && row[candidate] !== undefined && row[candidate] !== null) {
      const value = String(row[candidate]).trim();
      if (value !== '') return value;
    }
    const normalized = candidate.toLowerCase().replace(/[\s_-]+/g, '');
    const actualHeader = headerLookup.get(normalized);
    if (
      actualHeader &&
      row[actualHeader] !== undefined &&
      row[actualHeader] !== null
    ) {
      const value = String(row[actualHeader]).trim();
      if (value !== '') return value;
    }
  }
  return '';
}

function parseNumeric(raw: string, fallback = 0): number {
  if (!raw) return fallback;
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeHex(raw: string): string {
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : '#64748b';
}

function parseOptionalGrade(raw: string): 'A' | 'B' | 'C' | 'D' | undefined {
  const upper = raw.trim().toUpperCase();
  if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
    return upper;
  }
  return undefined;
}

export function parseExcelCatalogue(
  buffer: ArrayBuffer,
  fileName: string,
  isSampleDataset = false
): ParsedCatalogue {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded Excel workbook does not contain any sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const headerMatrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
  });

  if (headerMatrix.length === 0) {
    throw new Error('The uploaded Excel sheet is completely empty.');
  }

  const rawHeaders = (headerMatrix[0] ?? [])
    .map((cell) => String(cell ?? '').trim())
    .filter(Boolean);

  if (rawHeaders.length === 0) {
    throw new Error('No column headers were found in row 1 of the Excel sheet.');
  }

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (rows.length === 0) {
    throw new Error('The Excel file contains headers but no product data rows.');
  }

  const headerLookup = buildHeaderLookup(rawHeaders);
  const warnings: string[] = [];

  const hasStyleCol =
    readCell(rows[0], headerLookup, 'Style_Code', 'StyleCode', 'Style_Name', 'Product_Name') !== '';
  if (!hasStyleCol) {
    warnings.push(
      'Standard style columns (Style_Code / Style_Name) were missing on the first row; fallback identifiers were generated where needed.'
    );
  }

  const productBuckets = new Map<
    string,
    {
      product: Omit<CatalogueProduct, 'sizes' | 'skuCount'>;
      sizeSet: Set<string>;
      skuKeys: Set<string>;
      rowCount: number;
    }
  >();

  const attributeCounts = new Map<string, number>();
  const allSizesSet = new Set<string>();
  let successfulRows = 0;
  let failedRows = 0;
  let duplicateSkuRows = 0;

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];

    const hasAnyValue = Object.values(row).some(
      (v) => String(v ?? '').trim() !== ''
    );
    if (!hasAnyValue) {
      failedRows += 1;
      continue;
    }

    const styleCode = readCell(
      row,
      headerLookup,
      'Style_Code',
      'StyleCode',
      'Product_Code',
      'SKU'
    );
    const styleName = readCell(
      row,
      headerLookup,
      'Style_Name',
      'StyleName',
      'Product_Name',
      'Title'
    );

    if (!styleCode && !styleName) {
      failedRows += 1;
      continue;
    }

    const resolvedCode = styleCode || `ROW-${idx + 2}`;
    const resolvedName = styleName || resolvedCode;
    const colorName =
      readCell(
        row,
        headerLookup,
        'Vendor_Colour_Name',
        'Colour_Name',
        'Color_Name',
        'Colour',
        'Color'
      ) || 'Standard';
    const sizeCode = readCell(
      row,
      headerLookup,
      'Size_Code',
      'Size',
      'Size_Name'
    );

    const productId = `${resolvedCode}::${colorName}`.toLowerCase();
    const skuKey = `${productId}::${sizeCode.toLowerCase()}`;

    if (!productBuckets.has(productId)) {
      const attributes: Record<string, string> = {};
      for (const attrKey of KNOWN_ATTRIBUTE_KEYS) {
        const attrVal = readCell(row, headerLookup, attrKey);
        if (attrVal && attrVal.toUpperCase() !== 'NA') {
          attributes[attrKey] = attrVal;
          attributeCounts.set(attrKey, (attributeCounts.get(attrKey) ?? 0) + 1);
        }
      }

      const rawSampleRow: Record<string, string> = {};
      for (const header of rawHeaders) {
        const val = row[header];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          rawSampleRow[header] = String(val).trim();
        }
      }

      productBuckets.set(productId, {
        product: {
          id: productId,
          styleCode: resolvedCode,
          styleName: resolvedName,
          styleDescription: readCell(
            row,
            headerLookup,
            'Style_Description',
            'Description'
          ),
          brandName: readCell(row, headerLookup, 'Brand_Name', 'Brand') || 'Generic',
          colorName,
          ikColorName:
            readCell(row, headerLookup, 'IK_Colour_Name', 'Standard_Colour') ||
            colorName,
          ikColorCode: normalizeHex(
            readCell(row, headerLookup, 'IK_Colour_Code', 'Hex_Code', 'Color_Code')
          ),
          mrp: parseNumeric(readCell(row, headerLookup, 'MRP', 'Price', 'Cost'), 0),
          currency: readCell(row, headerLookup, 'Currency') || 'INR',
          gstTaxSlab: parseNumeric(
            readCell(row, headerLookup, 'GST_Tax_Slab', 'Tax'),
            0
          ),
          defaultGrade: parseOptionalGrade(readCell(row, headerLookup, 'Grade')),
          attributes,
          rawSampleRow,
        },
        sizeSet: new Set<string>(),
        skuKeys: new Set<string>(),
        rowCount: 0,
      });
    } else {
      // Aggregate attribute discovery counts for non-empty rows too
      for (const attrKey of KNOWN_ATTRIBUTE_KEYS) {
        const attrVal = readCell(row, headerLookup, attrKey);
        if (attrVal && attrVal.toUpperCase() !== 'NA') {
          attributeCounts.set(attrKey, (attributeCounts.get(attrKey) ?? 0) + 1);
        }
      }
    }

    const bucket = productBuckets.get(productId)!;
    if (sizeCode && bucket.skuKeys.has(skuKey)) {
      duplicateSkuRows += 1;
    } else {
      if (sizeCode) {
        bucket.skuKeys.add(skuKey);
        bucket.sizeSet.add(sizeCode);
        allSizesSet.add(sizeCode);
      }
      bucket.rowCount += 1;
      successfulRows += 1;
    }
  }

  if (productBuckets.size === 0) {
    throw new Error(
      'No valid product rows could be parsed. Ensure your Excel file includes Style_Code or Style_Name columns.'
    );
  }

  if (duplicateSkuRows > 0) {
    warnings.push(
      `Deduplicated ${duplicateSkuRows} duplicate product-size SKU row(s).`
    );
  }
  if (failedRows > 0) {
    warnings.push(
      `Skipped ${failedRows} row(s) missing both Style_Code and Style_Name.`
    );
  }

  const products: CatalogueProduct[] = Array.from(productBuckets.values()).map(
    ({ product, sizeSet, rowCount }) => ({
      ...product,
      sizes: sortSizes(sizeSet.size > 0 ? sizeSet : ['Free Size']),
      skuCount: rowCount,
    })
  );

  const availableAttributes = KNOWN_ATTRIBUTE_KEYS.filter(
    (key) => (attributeCounts.get(key) ?? 0) > 0
  );

  const metadata: CatalogueMetadata = {
    fileName,
    uploadedAt: new Date().toISOString(),
    isSampleDataset,
    totalRows: rows.length,
    successfulRows,
    failedRows,
    duplicateSkuRows,
    uniqueProductCount: products.length,
    headers: rawHeaders,
    availableAttributes,
    allSizes: sortSizes(allSizesSet),
    warnings,
  };

  return { metadata, products };
}
