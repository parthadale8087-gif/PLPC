import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'default' | 'red' | 'emerald' | 'amber';
  icon?: React.ReactNode;
}

const ACCENT_CLASSES = {
  default: 'border-slate-200 bg-white',
  red: 'border-red-200 bg-red-50/40',
  emerald: 'border-emerald-200 bg-emerald-50/40',
  amber: 'border-amber-200 bg-amber-50/40',
};

export function StatCard({
  label,
  value,
  hint,
  accent = 'default',
  icon,
}: StatCardProps) {
  return (
    <div className={`rounded-xl border p-5 shadow-xs ${ACCENT_CLASSES[accent]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        {icon && <div className="text-slate-600">{icon}</div>}
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-600">{hint}</div>}
    </div>
  );
}
