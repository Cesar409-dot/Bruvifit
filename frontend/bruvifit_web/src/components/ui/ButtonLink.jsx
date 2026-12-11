import { Link } from 'react-router-dom';
import { getButtonClassName } from './button-class.js';

export function ButtonLink({ to, variant = 'primary', size = 'md', icon: Icon, children, className = '', ...props }) {
  return (
    <Link to={to} className={getButtonClassName({ variant, size, className })} {...props}>
      {Icon ? <Icon size={18} aria-hidden="true" /> : null}
      {children}
    </Link>
  );
}
