import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { CatalogueMetadata } from '../../types/catalogue';
import { Button } from '../common/Button';

interface ExcelUploaderProps {
  metadata: CatalogueMetadata | null;
  isLoading: boolean;
  progress: number;
  error: string | null;
  storageWarning: string | null;
  onUploadFile: (file: File) => void;
  onLoadSample: () => void;
  onReplaceCatalogue: () => void;
}

export const ExcelUploader: React.FC<ExcelUploaderProps> = ({
  metadata,
  isLoading,
  progress,
  error,
  storageWarning,
  onUploadFile,
  onLoadSample,
  onReplaceCatalogue,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showAllHeaders, setShowAllHeaders] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onUploadFile(files[0]);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Import Catalogue Spreadsheet
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Upload an <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs text-zinc-700">.xlsx</code> or{' '}
              <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs text-zinc-700">.xls</code>{' '}
              file. Column headers, styles, sizes, and attributes are mapped by header name.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              onClick={onLoadSample}
              disabled={isLoading}
              leftIcon={<FileSpreadsheet className="h-4 w-4 text-zinc-600" />}
            >
              Load Sample File
            </Button>

            {metadata && (
              <Button
                variant="ghost"
                onClick={onReplaceCatalogue}
                disabled={isLoading}
                leftIcon={<RefreshCw className="h-4 w-4" />}
              >
                Clear Catalogue
              </Button>
            )}

            <Button
              variant="primary"
              onClick={() => inputRef.current?.click()}
              disabled={isLoading}
              leftIcon={<UploadCloud className="h-4 w-4" />}
            >
              {metadata ? 'Replace File' : 'Browse Excel File'}
            </Button>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/40'
              : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 hover:bg-zinc-100/60'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 shadow-2xs">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-800">
            Drop an Excel file here, or click to browse
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Supports .xlsx and .xls up to 25 MB
          </p>
        </div>

        {isLoading && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
              <span>Reading sheets and grouping products...</span>
              <span className="tabular-nums">{progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="font-medium">Could not import file</div>
              <div className="mt-0.5 text-xs text-rose-700">{error}</div>
            </div>
          </div>
        )}

        {storageWarning && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{storageWarning}</span>
          </div>
        )}
      </div>

      {metadata && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  {metadata.fileName}
                </h3>
                <p className="text-xs text-zinc-500">
                  Imported {new Date(metadata.uploadedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              {metadata.isSampleDataset ? 'Sample Dataset' : 'Uploaded File'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <ImportStat label="Total Rows" value={metadata.totalRows} />
            <ImportStat label="Successful Rows" value={metadata.successfulRows} />
            <ImportStat
              label="Skipped / Duplicate"
              value={metadata.failedRows + metadata.duplicateSkuRows}
            />
            <ImportStat
              label="Unique Products"
              value={metadata.uniqueProductCount}
            />
            <ImportStat label="Columns" value={metadata.headers.length} />
          </div>

          {metadata.warnings.length > 0 && (
            <div className="mt-4 space-y-1.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              {metadata.warnings.map((warn, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{warn}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 border-t border-zinc-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-zinc-700">
                Sizes ({metadata.allSizes.length}):{' '}
                <span className="font-normal text-zinc-600">
                  {metadata.allSizes.join(', ')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowAllHeaders((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                {showAllHeaders ? 'Hide' : 'Show'} {metadata.headers.length} columns
                {showAllHeaders ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {showAllHeaders && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {metadata.headers.map((header) => (
                  <span
                    key={header}
                    className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-700"
                  >
                    {header}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ImportStat: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5">
    <div className="text-[11px] font-medium text-zinc-500">{label}</div>
    <div className="mt-1 text-lg font-semibold text-zinc-900 tabular-nums">
      {value}
    </div>
  </div>
);
