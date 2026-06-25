import Logo from './Logo';
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  /** If true, renders as a full-page overlay. Otherwise renders inline. */
  fullPage?: boolean;
  /** Optional text displayed below the spinner */
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  fullPage = true,
  text = 'Loading…',
}) => {
  const spinner = (
    <div className="loading-spinner-content">
      <div className="loading-spinner-brand">
        <Logo size={48} iconOnly animated />
        <div className="loading-spinner-ring">
          <div className="loading-spinner-glow" />
        </div>
      </div>
      {text && <span className="loading-spinner-text">{text}</span>}
    </div>
  );

  if (fullPage) {
    return <div className="loading-spinner-overlay">{spinner}</div>;
  }

  return <div className="loading-spinner-inline">{spinner}</div>;
};

export default LoadingSpinner;
