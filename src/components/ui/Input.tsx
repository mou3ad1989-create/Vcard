import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  icon: Icon,
  error,
  hint,
  required,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1">
        {label}
        {required && <span className="text-indigo-400">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <Icon size={16} />
          </div>
        )}
        <input
          {...props}
          className={`
            w-full rounded-xl border text-sm text-white placeholder-slate-500
            transition-all duration-200 outline-none
            ${Icon ? 'pl-9' : 'pl-4'} pr-4 py-3
            ${
              error
                ? 'border-red-500/60 bg-red-900/10 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
                : 'border-slate-700 bg-slate-800/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
            }
            ${className}
          `}
        />
      </div>

      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1 mt-0.5">
          <span>⚠</span> {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-slate-500 mt-0.5">{hint}</p>
      )}
    </div>
  );
};
