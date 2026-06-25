import { type InputHTMLAttributes, type ReactNode, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './Input.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Label text displayed above the input */
  label?: string;
  /** Error message shown below the input */
  error?: string;
  /** Icon element rendered in the left prefix area */
  icon?: ReactNode;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  type = 'text',
  className = '',
  id,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const wrapperClasses = [
    'tf-input-wrapper',
    focused && 'tf-input-wrapper--focused',
    error && 'tf-input-wrapper--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const containerClasses = [
    'tf-input-container',
    icon && 'tf-input-container--has-icon',
    isPassword && 'tf-input-container--has-toggle',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses}>
      {label && (
        <label className="tf-input-label" htmlFor={inputId}>
          {label}
        </label>
      )}

      <div className={containerClasses}>
        {icon && <span className="tf-input-icon">{icon}</span>}

        <input
          id={inputId}
          type={resolvedType}
          className="tf-input-field"
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="tf-input-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>

      {error && <span className="tf-input-error">{error}</span>}
    </div>
  );
};

export default Input;
