import React from 'react';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  error,
  hint,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
        {label}
      </label>
      <textarea
        {...props}
        rows={3}
        className={`
          w-full rounded-xl border text-sm text-white placeholder-slate-500
          transition-all duration-200 outline-none px-4 py-3 resize-none
          ${
            error
              ? 'border-red-500/60 bg-red-900/10 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
              : 'border-slate-700 bg-slate-800/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
          }
          ${className}
        `}
      />
      {error && <p className="text-xs text-red-400 mt-0.5">⚠ {error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}
    </div>
  );
};
