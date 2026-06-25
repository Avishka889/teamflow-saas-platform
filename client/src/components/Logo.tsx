import { useId } from 'react';
import { Link } from 'react-router-dom';
import './Logo.css';

interface LogoProps {
  className?: string;
  size?: number;
  /** Hide the "TeamFlow" wordmark */
  iconOnly?: boolean;
  /** Subtle float + glow animation */
  animated?: boolean;
  /** Wrap in a link to /dashboard */
  linkToHome?: boolean;
}

export function LogoIcon({
  size = 32,
  gradientId,
  className = '',
}: {
  size?: number;
  gradientId: string;
  className?: string;
}) {
  return (
    <svg
      className={`logo-svg ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${gradientId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
        <linearGradient id={`${gradientId}-flow`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
        <linearGradient id={`${gradientId}-shine`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer hex shield */}
      <path
        d="M24 3L42 13.5V34.5L24 45L6 34.5V13.5L24 3Z"
        fill={`url(#${gradientId}-bg)`}
        fillOpacity="0.85"
      />
      <path
        d="M24 3L42 13.5V34.5L24 45L6 34.5V13.5L24 3Z"
        fill={`url(#${gradientId}-shine)`}
      />

      {/* Inner flow ring — team collaboration motif */}
      <path
        d="M24 12C17.4 12 12 17.4 12 24s5.4 12 12 12 12-5.4 12-12"
        stroke={`url(#${gradientId}-flow)`}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      <path
        d="M24 36C30.6 36 36 30.6 36 24S30.6 12 24 12"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />

      {/* Connected nodes */}
      <circle cx="24" cy="12" r="2.5" fill="#ffffff" />
      <circle cx="36" cy="24" r="2.5" fill="#2dd4bf" />
      <circle cx="24" cy="36" r="2.5" fill="#a855f7" />
      <circle cx="12" cy="24" r="2.5" fill="#ffffff" opacity="0.8" />

      {/* Center pulse */}
      <circle cx="24" cy="24" r="4" fill="#ffffff" fillOpacity="0.95" />
      <circle cx="24" cy="24" r="6" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.25" />
    </svg>
  );
}

const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 32,
  iconOnly = false,
  animated = false,
  linkToHome = false,
}) => {
  const gradientId = useId().replace(/:/g, '');

  const content = (
    <>
      <div className="logo-icon-wrap">
        <LogoIcon size={size} gradientId={gradientId} />
      </div>
      {!iconOnly && (
        <span className="logo-text" style={{ fontSize: size * 0.58 }}>
          TeamFlow
        </span>
      )}
    </>
  );

  const classes = [
    'logo-container',
    iconOnly && 'logo-container--icon-only',
    animated && 'logo-container--animated',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (linkToHome) {
    return (
      <Link to="/dashboard" className={classes} aria-label="TeamFlow home">
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
};

export default Logo;
