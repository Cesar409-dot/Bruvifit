import { getButtonClassName } from './button-class.js';

export function Button({ variant = 'primary', size = 'md', icon: Icon, children, loading = false, loadingLabel = 'Carregando…', disabled, className = '', type = 'button', ...props }) {
  const classes = getButtonClassName({ variant, size, className });

  return (
    <button type={type} className={classes} {...props} disabled={disabled || loading} aria-busy={loading || undefined}>
      {Icon ? <Icon size={18} aria-hidden="true" /> : null}
      {loading ? loadingLabel : children}
    </button>
  );
}
