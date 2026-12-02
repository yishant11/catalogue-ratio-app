import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

export interface FilterConfig {
  key: string;
  options: string[];
}

interface CatalogueFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterConfigs: FilterConfig[];
  activeFilters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  onResetFilters: () => void;
}

export const CatalogueFilters: React.FC<CatalogueFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filterConfigs,
  activeFilters,
  onFilterChange,
  onResetFilters,
}) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    Object.values(activeFilters).some((v) => v !== '' && v !== 'ALL');

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by product name or style code..."
            aria-label="Filter products by name or style code"
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        {filterConfigs.slice(0, 4).map(({ key, options }) => (
          <Select
            key={key}
            aria-label={`Filter by ${key}`}
            value={activeFilters[key] ?? 'ALL'}
            onChange={(e) => onFilterChange(key, e.target.value)}
          >
            <option value="ALL">All {key}</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </Select>
        ))}
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex items-center justify-end border-t border-zinc-100 pt-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
};
