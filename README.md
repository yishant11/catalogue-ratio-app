# MerchRatio — Product Catalogue & Grade-wise Size Ratio Management

A browser-only React + TypeScript application for importing product catalogues from Excel (`.xlsx` / `.xls`), managing multi-grade product carts (`A`, `B`, `C`, `D`), configuring dynamic attribute-level size ratios, and exporting ratio configurations in the required JSON format.

## Setup & Run Instructions

```bash
cd catalogue-ratio-app
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Approach Used for Grade-wise Ratio & Dynamic Grouping

1. **Header-Driven Excel Parsing (`src/utils/excelParser.ts`)**:

   - Reads column headers dynamically via SheetJS (`xlsx`) rather than relying on hardcoded column positions.
   - Groups SKU rows into unique products by `(Style_Code, Vendor_Colour_Name)` while aggregating each product's exact available sizes and sorting them naturally (`XS`–`3XL`, numeric, or age-based such as `4-5Y`).
   - Captures an optional `Grade` column if provided in a custom Excel sheet, and safely falls back to user-assigned Grades (`A`, `B`, `C`, `D`) in the Cart.
2. **Dynamic Attribute-Level Grouping (`src/utils/grouping.ts`)**:

   - Cart items are grouped dynamically by the selected ratio level (`Brick`, `Category`, `Brick + Neck`, or `Brick + Sleeve`).
   - Missing or empty attribute values (for example `Neck` on Trousers) are grouped deterministically under `Unspecified` so no cart items are dropped.
   - Each group computes the union of available sizes across its products and tracks which Grades are active in the Cart.
3. **Independent Grade-wise Ratio Matrix (`src/hooks/useRatioConfiguration.ts`)**:

   - Ratios are stored in a nested map keyed by `[groupKey][grade][size]` so edits to one Grade (`A`–`D`) or one attribute group never affect any other Grade or group.
   - Ratios are validated as non-negative whole numbers (`src/utils/validation.ts`) and persisted in `localStorage` alongside cart selections and catalogue metadata (`src/utils/storage.ts`).
4. **JSON Output (`src/utils/ratioGenerator.ts`)**:

   - Produces the exact array schema from `Sample Ratio Format.docx` (`title`, `attribute_data`, `size`, `grade`) with live preview, pre-export validation, clipboard copy, and `.json` file download.

## Architecture & State Management

- **State Management**: Implemented using domain-specific **React Custom Hooks** (`useCatalogue`, `useCart`, `useRatioConfiguration`) + `localStorage` persistence rather than Redux or Context API, keeping state updates localized, strongly typed, and free of extra boilerplate.
- **Directory Structure**:
  - `src/types/` — TypeScript interfaces (`catalogue.ts`, `cart.ts`, `ratio.ts`)
  - `src/utils/` — Pure parsing, grouping, ratio JSON generation, validation, and storage logic
  - `src/hooks/` — Stateful hooks with LocalStorage sync
  - `src/components/` — Reusable `common/`, `layout/`, `catalogue/`, `cart/`, and `ratio/` components
  - `src/pages/` — `Dashboard`, `UploadCatalogue`, `ProductCatalogue`, `Cart`, and `RatioConfiguration`
