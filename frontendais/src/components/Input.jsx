import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const Input = forwardRef(({
  label,
  id,
  error,
  icon: Icon,
  type = 'text',
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordType = type === 'password';
  const activeType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="pointer-events-none absolute left-3.5 text-slate-400 transition-colors group-focus-within:text-blue-600">
            <Icon className="h-4 w-4" />
          </div>
        )}

        <input
          ref={ref}
          id={id}
          type={activeType}
          className={`
            w-full rounded-xl border bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 
            placeholder:text-slate-400 backdrop-blur-sm transition-all duration-200
            focus:bg-white focus:outline-none focus:ring-4
            disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400
            ${Icon ? 'pl-10' : 'pl-4'}
            ${isPasswordType ? 'pr-10' : 'pr-4'}
            ${error
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10'
              : 'border-slate-200/80 hover:border-slate-300 focus:border-blue-600 focus:ring-blue-600/10'
            }
            ${className}
          `}
          {...props}
        />

        {isPasswordType && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error && (
        <span className="text-xs font-medium text-red-500 transition-all animate-in fade-in slide-in-from-top-1">
          {error}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';