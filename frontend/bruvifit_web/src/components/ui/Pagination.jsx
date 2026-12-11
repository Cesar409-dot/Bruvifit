import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Pagination.module.css';

function pageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) items.push('before')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < total - 1) items.push('after')
  items.push(total)
  return items
}

export function Pagination({ pagina = 1, totalPaginas = 3, onPageChange, ariaLabel = 'Paginação' }) {
  const total = Math.max(1, Number(totalPaginas) || 1)
  const current = Math.min(Math.max(1, Number(pagina) || 1), total)
  return (
    <nav className={styles.pagination} aria-label={ariaLabel}>
      <button type="button" className={styles.button} aria-label="Página anterior" disabled={current <= 1} onClick={() => onPageChange?.(current - 1)}>
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      {pageItems(current, total).map((item) => item === 'before' || item === 'after' ? (
        <span className={styles.ellipsis} key={item} aria-hidden="true">…</span>
      ) : (
        <button key={item} type="button" className={[styles.button, item === current ? styles.active : ''].filter(Boolean).join(' ')} aria-label={`Página ${item}`} aria-current={item === current ? 'page' : undefined} onClick={() => onPageChange?.(item)}>
          {item}
        </button>
      ))}
      <button type="button" className={styles.button} aria-label="Próxima página" disabled={current >= total} onClick={() => onPageChange?.(current + 1)}>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
