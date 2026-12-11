import styles from './Button.module.css';

export function getButtonClassName({ variant = 'primary', size = 'md', className = '' } = {}) {
  return [
    styles.button,
    styles[variant],
    size === 'sm' ? styles.sm : styles.md,
    className,
  ].filter(Boolean).join(' ');
}
