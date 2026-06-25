import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import './Button.css';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...rest
}) => {
  const classes = [
    'tf-btn',
    `tf-btn--${variant}`,
    `tf-btn--${size}`,
    loading && 'tf-btn--loading',
    disabled && 'tf-btn--disabled',
    fullWidth && 'tf-btn--full',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} disabled={disabled || loading} {...rest}>
      {loading && <span className="tf-btn__spinner" />}
      {!loading && icon && <span className="tf-btn__icon">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
