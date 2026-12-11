export function getInventoryStatus(stock, minimum) {
  if (stock == null) return 'Não informado'
  const quantity = Number(stock)
  if (!Number.isFinite(quantity) || quantity < 0) return 'Não informado'
  if (quantity === 0) return 'Sem estoque'
  if (minimum == null) return 'Mínimo não informado'
  const limit = Number(minimum)
  if (!Number.isFinite(limit) || limit < 0) return 'Mínimo não informado'
  return quantity <= limit ? 'Baixo' : 'Normal'
}
