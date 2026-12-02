import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { CatalogueMetadata } from '../types/catalogue';
import { ExcelUploader } from '../components/catalogue/ExcelUploader';
import { Button } from '../components/common/Button';

interface UploadCatalogueProps {
  metadata: CatalogueMetadata | null;
  isLoading: boolean;
  progress: number;
  error: string | null;
  storageWarning: string | null;
  onUploadFile: (file: File) => void;
  onLoadSample: () => void;
  onReplaceCatalogue: () => void;
  onProceedToCatalogue: () => void;
}

export const UploadCatalogue: React.FC<UploadCatalogueProps> = ({
  metadata,
  isLoading,
  progress,
  error,
  storageWarning,
  onUploadFile,
  onLoadSample,
  onReplaceCatalogue,
  onProceedToCatalogue,
}) => {
  return (
    <div className="space-y-5">
      <ExcelUploader
        metadata={metadata}
        isLoading={isLoading}
        progress={progress}
        error={error}
        storageWarning={storageWarning}
        onUploadFile={onUploadFile}
        onLoadSample={onLoadSample}
        onReplaceCatalogue={onReplaceCatalogue}
      />

      {metadata && (
        <div className="flex justify-end">
          <Button
            variant="primary"
            onClick={onProceedToCatalogue}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue to Product Catalogue ({metadata.uniqueProductCount} styles)
          </Button>
        </div>
      )}
    </div>
  );
};
