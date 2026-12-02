import { useMemo, useState } from 'react';
import { DashboardLayout } from './components/layout/DashboardLayout';
import type { NavPage } from './components/layout/Sidebar';
import { useCatalogue } from './hooks/useCatalogue';
import { useCart } from './hooks/useCart';
import { useRatioConfiguration } from './hooks/useRatioConfiguration';
import { Dashboard } from './pages/Dashboard';
import { UploadCatalogue } from './pages/UploadCatalogue';
import { ProductCatalogue } from './pages/ProductCatalogue';
import { Cart } from './pages/Cart';
import { RatioConfiguration } from './pages/RatioConfiguration';

export function App() {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const {
    metadata,
    products,
    isLoading,
    progress,
    error,
    storageWarning,
    uploadExcelFile,
    loadSampleCatalogue,
    clearCatalogue,
  } = useCatalogue();

  const {
    items: cartItems,
    gradeCounts,
    configuredGrades,
    addProducts,
    updateGrade,
    removeProduct,
    clearCart,
  } = useCart();

  const {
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
  } = useRatioConfiguration(cartItems);

  const hasNonZeroRatios = useMemo(
    () => jsonOutput.some((entry) => entry.size.some((sz) => sz.value > 0)),
    [jsonOutput]
  );

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={setActivePage}
      activeDatasetName={metadata?.fileName ?? null}
      cartCount={cartItems.length}
      productCount={products.length}
      ratioConfigured={hasNonZeroRatios}
      globalSearch={searchQuery}
      onGlobalSearchChange={(val) => {
        setSearchQuery(val);
        if (activePage !== 'catalogue' && val.trim().length > 0) {
          setActivePage('catalogue');
        }
      }}
      onSearchSubmit={() => setActivePage('catalogue')}
    >
      {activePage === 'overview' && (
        <Dashboard
          metadata={metadata}
          products={products}
          cartItems={cartItems}
          gradeCounts={gradeCounts}
          configuredGrades={configuredGrades}
          ratioLevel={ratioLevel}
          groups={groups}
          hasNonZeroRatios={hasNonZeroRatios}
          lastSavedAt={lastSavedAt}
          onNavigate={setActivePage}
          onLoadSample={async () => {
            const parsed = await loadSampleCatalogue();
            if (parsed) setActivePage('catalogue');
          }}
        />
      )}

      {activePage === 'upload' && (
        <UploadCatalogue
          metadata={metadata}
          isLoading={isLoading}
          progress={progress}
          error={error}
          storageWarning={storageWarning}
          onUploadFile={async (file) => {
            await uploadExcelFile(file);
          }}
          onLoadSample={async () => {
            await loadSampleCatalogue();
          }}
          onReplaceCatalogue={() => {
            clearCatalogue();
          }}
          onProceedToCatalogue={() => setActivePage('catalogue')}
        />
      )}

      {activePage === 'catalogue' && (
        <ProductCatalogue
          metadata={metadata}
          products={products}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartItems={cartItems}
          onAddProductsToCart={addProducts}
          onGoToUpload={() => setActivePage('upload')}
          onLoadSample={loadSampleCatalogue}
          onGoToCart={() => setActivePage('cart')}
        />
      )}

      {activePage === 'cart' && (
        <Cart
          items={cartItems}
          gradeCounts={gradeCounts}
          ratioLevel={ratioLevel}
          ratioMap={ratioMap}
          onGradeChange={updateGrade}
          onRemoveProduct={removeProduct}
          onClearCart={clearCart}
          onBrowseCatalogue={() => setActivePage('catalogue')}
          onConfigureRatios={() => setActivePage('ratio')}
        />
      )}

      {activePage === 'ratio' && (
        <RatioConfiguration
          cartCount={cartItems.length}
          ratioLevel={ratioLevel}
          onChangeRatioLevel={setRatioLevel}
          groups={groups}
          ratioMap={ratioMap}
          onlyActiveGrades={onlyActiveGrades}
          onToggleOnlyActiveGrades={setOnlyActiveGrades}
          jsonOutput={jsonOutput}
          validation={validation}
          lastSavedAt={lastSavedAt}
          onChangeValue={setSizeRatio}
          onResetGroupGrade={resetGroupGrade}
          onResetAll={resetAllRatios}
          onSaveConfiguration={markSaved}
          onGoToCart={() => setActivePage('cart')}
        />
      )}
    </DashboardLayout>
  );
}

export default App;
