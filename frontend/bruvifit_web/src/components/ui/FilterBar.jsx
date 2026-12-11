import styles from './FilterBar.module.css'
import { Button } from './Button.jsx'

export function FilterBar({ children, onSubmit, onClear, clearLabel = 'Limpar filtros', submitLabel = 'Buscar', columns = 4 }) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={`${styles.fields} ${styles[`columns${columns}`]}`}>{children}</div>
      <div className={styles.actions}>
        <Button variant="secondary" size="sm" type="button" onClick={onClear}>{clearLabel}</Button>
        <Button size="sm" type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}
