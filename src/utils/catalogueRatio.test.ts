import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as XLSX from 'xlsx';
import { parseExcelCatalogue, sortSizes } from './excelParser';
import { groupCartItemsByRatioLevel } from './grouping';
import { generateRatioJson } from './ratioGenerator';
import {
  sanitizeRatioInput,
  validateRatioConfiguration,
} from './validation';
import type { CartItem } from '../types/cart';
import type { CatalogueProduct } from '../types/catalogue';
import type { GroupGradeRatioMap } from '../types/ratio';

function makeProduct(
  id: string,
  sizes: string[],
  attributes: Record<string, string>
): CatalogueProduct {
  return {
    id,
    styleCode: id,
    styleName: `Style ${id}`,
    styleDescription: '',
    brandName: 'Shree',
    colorName: 'Black',
    ikColorName: 'Black',
    ikColorCode: '#000000',
    mrp: 1999,
    currency: 'INR',
    gstTaxSlab: 0.18,
    sizes,
    skuCount: sizes.length,
    attributes,
    rawSampleRow: {},
  };
}

describe('excelParser', () => {
  it('parses the provided sample catalogue Excel file dynamically by header name', () => {
    const samplePath = path.resolve(
      __dirname,
      '../../public/sample-catalogue.xlsx'
    );
    const buf = fs.readFileSync(samplePath);
    const arrayBuffer = buf.buffer.slice(
      buf.byteOffset,
      buf.byteOffset + buf.byteLength
    );

    const parsed = parseExcelCatalogue(
      arrayBuffer,
      'sample catalogue file.xlsx',
      true
    );

    expect(parsed.metadata.totalRows).toBe(403);
    expect(parsed.metadata.successfulRows).toBe(403);
    expect(parsed.metadata.failedRows).toBe(0);
    expect(parsed.metadata.headers).toHaveLength(57);
    expect(parsed.products).toHaveLength(77);
    expect(parsed.metadata.allSizes).toEqual([
      'XS',
      'S',
      'M',
      'L',
      'XL',
      'XXL',
      '3XL',
    ]);
  });

  it('deduplicates duplicate product-size rows and skips blank rows', () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([
      {
        Style_Code: '1001',
        Style_Name: 'Classic Tee',
        Vendor_Colour_Name: 'Navy',
        Size_Code: 'S',
        Brick: 'T-Shirts',
        Category: 'Top_Wear',
      },
      {
        Style_Code: '1001',
        Style_Name: 'Classic Tee',
        Vendor_Colour_Name: 'Navy',
        Size_Code: 'S',
        Brick: 'T-Shirts',
        Category: 'Top_Wear',
      },
      {
        Style_Code: '1001',
        Style_Name: 'Classic Tee',
        Vendor_Colour_Name: 'Navy',
        Size_Code: 'M',
        Brick: 'T-Shirts',
        Category: 'Top_Wear',
      },
      {
        Style_Code: '',
        Style_Name: '',
        Vendor_Colour_Name: '',
        Size_Code: '',
      },
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;

    const parsed = parseExcelCatalogue(out, 'test.xlsx');
    expect(parsed.products).toHaveLength(1);
    expect(parsed.products[0].sizes).toEqual(['S', 'M']);
    expect(parsed.metadata.duplicateSkuRows).toBe(1);
    expect(parsed.metadata.failedRows).toBe(1);
  });

  it('captures optional Grade column from uploaded Excel when present', () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([
      {
        Style_Code: '2001',
        Style_Name: 'Linen Shirt',
        Vendor_Colour_Name: 'White',
        Size_Code: 'M',
        Brick: 'Shirts',
        Grade: 'B',
      },
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;

    const parsed = parseExcelCatalogue(out, 'graded.xlsx');
    expect(parsed.products[0].defaultGrade).toBe('B');
  });

  it('sorts apparel sizes and age sizes naturally', () => {
    expect(sortSizes(['XXL', 'S', 'XS', 'L', 'M', '3XL'])).toEqual([
      'XS',
      'S',
      'M',
      'L',
      'XXL',
      '3XL',
    ]);
    expect(sortSizes(['13-14Y', '4-5Y', '7-8Y', '5-6Y'])).toEqual([
      '4-5Y',
      '5-6Y',
      '7-8Y',
      '13-14Y',
    ]);
  });
});

describe('grouping across all four ratio levels', () => {
  const cart: CartItem[] = [
    {
      id: 'p1',
      grade: 'A',
      addedAt: '',
      product: makeProduct('P1', ['XS', 'S', 'M', 'L'], {
        Brick: 'T-Shirts',
        Category: 'Top_Wear',
        Neck: 'Round Neck',
        Sleeve: 'Half Sleeve',
      }),
    },
    {
      id: 'p2',
      grade: 'B',
      addedAt: '',
      product: makeProduct('P2', ['S', 'M', 'L', 'XL'], {
        Brick: 'T-Shirts',
        Category: 'Top_Wear',
        Neck: 'Polo Neck',
        Sleeve: 'Half Sleeve',
      }),
    },
    {
      id: 'p3',
      grade: 'C',
      addedAt: '',
      product: makeProduct('P3', ['S', 'M', 'L', '3XL'], {
        Brick: 'Shirts',
        Category: 'Top_Wear',
        Sleeve: 'Full Sleeve',
      }),
    },
    {
      id: 'p4',
      grade: 'D',
      addedAt: '',
      product: makeProduct('P4', ['S', 'M', 'L'], {
        Brick: 'Trousers',
        Category: 'Bottom_Wear',
      }),
    },
  ];

  it('groups dynamically by Brick, Category, Brick + Neck, and Brick + Sleeve', () => {
    expect(groupCartItemsByRatioLevel(cart, 'Brick').map((g) => g.title)).toEqual([
      'Shirts',
      'T-Shirts',
      'Trousers',
    ]);

    expect(
      groupCartItemsByRatioLevel(cart, 'Category').map((g) => g.title)
    ).toEqual(['Bottom_Wear', 'Top_Wear']);

    expect(
      groupCartItemsByRatioLevel(cart, 'Brick + Neck').map((g) => g.title)
    ).toEqual([
      'Shirts + Unspecified',
      'T-Shirts + Polo Neck',
      'T-Shirts + Round Neck',
      'Trousers + Unspecified',
    ]);

    expect(
      groupCartItemsByRatioLevel(cart, 'Brick + Sleeve').map((g) => g.title)
    ).toEqual([
      'Shirts + Full Sleeve',
      'T-Shirts + Half Sleeve',
      'Trousers + Unspecified',
    ]);
  });

  it('maintains independent grade-wise ratios and emits Sample Ratio Format JSON', () => {
    const groups = groupCartItemsByRatioLevel(cart, 'Brick');
    const tshirtGroup = groups.find((g) => g.title === 'T-Shirts')!;
    const shirtGroup = groups.find((g) => g.title === 'Shirts')!;

    const ratioMap: GroupGradeRatioMap = {
      [tshirtGroup.groupKey]: {
        A: { XS: 1, S: 1, M: 2, L: 1, XL: 0 },
        B: { XS: 0, S: 2, M: 2, L: 1, XL: 1 },
      },
      [shirtGroup.groupKey]: {
        C: { S: 1, M: 1, L: 2, '3XL': 1 },
      },
    };

    const json = generateRatioJson(groups, ratioMap, {
      onlyActiveGrades: true,
    });

    expect(json).toHaveLength(4);
    const tshirtA = json.find(
      (item) => item.title === 'T-Shirts' && item.grade === 'A'
    )!;
    const tshirtB = json.find(
      (item) => item.title === 'T-Shirts' && item.grade === 'B'
    )!;

    expect(tshirtA.attribute_data).toEqual([{ key: 'Brick', value: 'T-Shirts' }]);
    expect(tshirtA.size).toEqual([
      { size: 'XS', value: 1 },
      { size: 'S', value: 1 },
      { size: 'M', value: 2 },
      { size: 'L', value: 1 },
      { size: 'XL', value: 0 },
    ]);
    expect(tshirtB.size).toEqual([
      { size: 'XS', value: 0 },
      { size: 'S', value: 2 },
      { size: 'M', value: 2 },
      { size: 'L', value: 1 },
      { size: 'XL', value: 1 },
    ]);

    const validation = validateRatioConfiguration(
      groups,
      ratioMap,
      (g) => g.presentGrades
    );
    expect(validation.isValid).toBe(true);
  });
});

describe('validation', () => {
  it('rejects negative and decimal ratio inputs while allowing zero', () => {
    expect(sanitizeRatioInput('0')).toEqual({ valid: true, value: 0 });
    expect(sanitizeRatioInput('3')).toEqual({ valid: true, value: 3 });
    expect(sanitizeRatioInput('-1').valid).toBe(false);
    expect(sanitizeRatioInput('1.5').valid).toBe(false);
  });
});
