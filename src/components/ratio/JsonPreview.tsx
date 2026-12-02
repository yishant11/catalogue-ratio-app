import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  AlertTriangle,
  AlertCircle,
  Code2,
} from 'lucide-react';
import type { RatioOutputItem } from '../../types/ratio';
import type { RatioValidationResult } from '../../utils/validation';
import { Button } from '../common/Button';

interface JsonPreviewProps {
  data: RatioOutputItem[];
  validation: RatioValidationResult;
  onSaveConfiguration: () => void;
  lastSavedAt: string | null;
}

export const JsonPreview: React.FC<JsonPreviewProps> = ({
  data,
  validation,
  onSaveConfiguration,
  lastSavedAt,
}) => {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const formattedJson = useMemo(() => JSON.stringify(data, null, 2), [data]);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleCopy = async () => {
    if (!validation.isValid) {
      showFeedback('error', 'Resolve validation errors before copying JSON.');
      return;
    }
    try {
      await navigator.clipboard.writeText(formattedJson);
      onSaveConfiguration();
      showFeedback('success', 'Ratio JSON copied to clipboard.');
    } catch {
      showFeedback('error', 'Clipboard access was blocked by the browser.');
    }
  };

  const handleDownload = () => {
    if (!validation.isValid) {
      showFeedback('error', 'Resolve validation errors before downloading JSON.');
      return;
    }
    try {
      const blob = new Blob([formattedJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'grade-wise-ratio.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      onSaveConfiguration();
      showFeedback('success', 'Downloaded grade-wise-ratio.json.');
    } catch {
      showFeedback('error', 'Could not download JSON file.');
    }
  };

  return (
    <div
      id="ratio-json-preview"
      className="rounded-xl border border-zinc-200 bg-white shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-zinc-600" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">
              Ratio JSON Output
            </h3>
            <p className="text-xs text-zinc-500">
              {data.length} configuration object{data.length === 1 ? '' : 's'}
              {lastSavedAt
                ? ` · Last saved ${new Date(lastSavedAt).toLocaleTimeString()}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            leftIcon={<Copy className="h-3.5 w-3.5" />}
          >
            Copy JSON
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleDownload}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Download JSON
          </Button>
        </div>
      </div>

      <div className="space-y-3 p-5">
        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {validation.errors.length > 0 && (
          <div className="space-y-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            {validation.errors.map((err, i) => (
              <div key={i} className="flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {validation.warnings.length > 0 && (
          <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
            {validation.warnings.slice(0, 4).map((warn, i) => (
              <div key={i} className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>{warn}</span>
              </div>
            ))}
            {validation.warnings.length > 4 && (
              <div className="pl-5 text-[11px] text-amber-700">
                +{validation.warnings.length - 4} more warning(s)
              </div>
            )}
          </div>
        )}

        <pre className="max-h-[420px] overflow-auto rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
          {formattedJson}
        </pre>
      </div>
    </div>
  );
};
