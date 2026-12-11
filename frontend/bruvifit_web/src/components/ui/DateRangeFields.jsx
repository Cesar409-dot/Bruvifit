import styles from './DateRangeFields.module.css'
export function DateRangeFields({ start, end, onChange, startKey = 'inicio', endKey = 'fim', idPrefix = 'date-range', startLabel = 'Data inicial', endLabel = 'Data final', min, max }) {
  return (
    <div className={styles.range}>
      <label htmlFor={idPrefix + '-' + startKey}><span>{startLabel}</span><input id={idPrefix + '-' + startKey} type="date" min={min} max={max} value={start || ''} onChange={(event) => onChange(startKey, event.target.value)} /></label>
      <label htmlFor={idPrefix + '-' + endKey}><span>{endLabel}</span><input id={idPrefix + '-' + endKey} type="date" min={min} max={max} value={end || ''} onChange={(event) => onChange(endKey, event.target.value)} /></label>
    </div>
  )
}
