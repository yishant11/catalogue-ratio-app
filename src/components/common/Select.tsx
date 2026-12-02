import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  className = '',
  children,
  id,
  ...rest
}) => {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-xs font-medium text-zinc-700"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 transition-colors focus:border-zinc-400 focus:outline-none disabled:bg-zinc-100 disabled:text-zinc-400 ${className}`}
        {...rest}
      >
        {children}
      </select>
    </div>
  );
};
