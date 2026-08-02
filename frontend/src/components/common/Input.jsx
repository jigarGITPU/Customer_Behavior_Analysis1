import { forwardRef, useState } from 'react';
import { classNames } from '../../utils/helpers';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const Input = forwardRef(({
  label,
  error,
  helperText,
  type = 'text',
  leftIcon: LeftIcon,
  fullWidth = true,
  className,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={classNames(fullWidth ? 'w-full' : '', className)}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <LeftIcon className="h-5 w-5" />
          </div>
        )}
        <input
          ref={ref}
          type={inputType}
          className={classNames(
            'block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm transition-colors',
            LeftIcon ? 'pl-10' : 'pl-3',
            isPassword ? 'pr-10' : 'pr-3',
            error ? 'border-danger-500 text-danger-900 focus:border-danger-500 focus:ring-danger-500' : 'border-slate-300',
            props.disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : 'bg-white text-slate-900',
            'py-2 border'
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger-600">{error.message || error}</p>
      )}
      {!error && helperText && (
        <p className="mt-1 text-sm text-slate-500">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
