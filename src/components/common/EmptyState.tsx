import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500">
      {icon}
    </div>
    <h3 className="mt-4 text-sm font-semibold text-zinc-900">{title}</h3>
    <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
      {description}
    </p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
