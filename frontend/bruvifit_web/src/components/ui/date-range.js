export const MIN_REPORT_DATE = '2026-01-01'
export function todayLocalDate(now = new Date()) {
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}
export function validateDateRange(start, end, { min = '', max, today } = {}) {
  if ((start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) || (end && !/^\d{4}-\d{2}-\d{2}$/.test(end))) return 'Informe datas válidas.'
  if (start && start < min) return 'A data inicial não pode ser anterior a ' + min + '.'
  if (end && end < min) return 'A data final não pode ser anterior a ' + min + '.'
  const effectiveMax = max ?? today ?? null
  if (effectiveMax && start && start > effectiveMax) return 'A data inicial não pode ser futura.'
  if (effectiveMax && end && end > effectiveMax) return 'A data final não pode ser futura.'
  if (start && end && start > end) return 'A data inicial deve ser igual ou anterior à final.'
  return ''
}
