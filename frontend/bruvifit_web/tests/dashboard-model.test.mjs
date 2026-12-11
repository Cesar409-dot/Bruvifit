import test from 'node:test'
import assert from 'node:assert/strict'
import { dashboardParams, initialDashboardFilters, monthStartLocalDate } from '../src/pages/dashboard/model/dashboard-model.js'
import { validateDateRange } from '../src/components/ui/date-range.js'

test('Dashboard inicia no primeiro dia do mês atual até hoje', () => {
  const today = new Date('2026-12-15T12:00:00')
  assert.equal(monthStartLocalDate(today), '2026-12-01')
  assert.equal(initialDashboardFilters.category, 'all')
  assert.equal(initialDashboardFilters.payment, 'all')
})

test('Dashboard envia janela civil e filtros opcionais', () => {
  assert.deepEqual(dashboardParams({ inicio: '2026-11-01', fim: '2026-11-30', category: 'Camisetas', payment: 'PIX' }), {
    inicio: '2026-11-01', fim: '2026-11-30', categoria: 'Camisetas', formaPagamento: 'PIX',
  })
  assert.equal(validateDateRange('2026-12-15', '2026-12-15', { min: '2026-01-01', max: '2026-12-15' }), '')
  assert.match(validateDateRange('2025-12-01', '2026-12-15', { min: '2026-01-01', max: '2026-12-15' }), /01\/01\/2026|2026-01-01/)
})
