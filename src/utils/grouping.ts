import { GRADES, type CartItem, type Grade } from '../types/cart';
import {
  RATIO_LEVEL_OPTIONS,
  type DynamicAttributeGroup,
  type RatioAttributeData,
  type RatioLevel,
} from '../types/ratio';
import { sortSizes } from './excelParser';

export function getAttributesForRatioLevel(ratioLevel: RatioLevel): string[] {
  const option = RATIO_LEVEL_OPTIONS.find((opt) => opt.value === ratioLevel);
  return option ? option.attributes : ['Brick'];
}

export function buildGroupDescriptor(
  item: CartItem,
  ratioLevel: RatioLevel
): {
  groupKey: string;
  title: string;
  attributeData: RatioAttributeData[];
} {
  const attributeKeys = getAttributesForRatioLevel(ratioLevel);
  const attributeData: RatioAttributeData[] = attributeKeys.map((key) => {
    const rawValue = item.product.attributes[key]?.trim();
    return {
      key,
      value: rawValue && rawValue.length > 0 ? rawValue : 'Unspecified',
    };
  });

  const groupKey = attributeData
    .map((entry) => `${entry.key}=${entry.value}`)
    .join('||');
  const title = attributeData.map((entry) => entry.value).join(' + ');

  return { groupKey, title, attributeData };
}

export function groupCartItemsByRatioLevel(
  cartItems: CartItem[],
  ratioLevel: RatioLevel
): DynamicAttributeGroup[] {
  const groupMap = new Map<
    string,
    {
      title: string;
      attributeData: RatioAttributeData[];
      products: CartItem[];
      sizeSet: Set<string>;
      gradeSet: Set<Grade>;
    }
  >();

  for (const item of cartItems) {
    const { groupKey, title, attributeData } = buildGroupDescriptor(
      item,
      ratioLevel
    );

    if (!groupMap.has(groupKey)) {
      groupMap.set(groupKey, {
        title,
        attributeData,
        products: [],
        sizeSet: new Set<string>(),
        gradeSet: new Set<Grade>(),
      });
    }

    const bucket = groupMap.get(groupKey)!;
    bucket.products.push(item);
    for (const sz of item.product.sizes) {
      bucket.sizeSet.add(sz);
    }
    bucket.gradeSet.add(item.grade);
  }

  return Array.from(groupMap.entries())
    .map(([groupKey, bucket]) => ({
      groupKey,
      title: bucket.title,
      attributeData: bucket.attributeData,
      products: bucket.products,
      sizes: sortSizes(bucket.sizeSet),
      presentGrades: GRADES.filter((g) => bucket.gradeSet.has(g)),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}
