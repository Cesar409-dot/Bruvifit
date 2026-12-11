const STORAGE_KEY = 'bruvifit_product_create_operation_v1'

function read() {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY)
    return value ? JSON.parse(value) : null
  } catch { return null }
}
function write(value) {
  try { if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value)); else sessionStorage.removeItem(STORAGE_KEY) } catch { /* storage indisponível */ }
}
export function productCreateFingerprint(form, variants) {
  return JSON.stringify({ form, variants: variants.map(({ sku, size, color, stock, minimum }) => ({ sku, size, color, stock, minimum })) })
}
export function getProductCreateOperation(fingerprint) { const operation = read(); return operation?.fingerprint === fingerprint ? operation : null }
export function getPendingProductCreateOperation() {
  const operation = read()
  return operation?.root?.state === 'pending' || operation?.children?.some((entry) => entry?.state === 'pending') ? operation : null
}
export function startProductCreateOperation(fingerprint, variantCount) { const operation = { fingerprint, variantCount, root: { state: 'pending' }, children: [] }; write(operation); return operation }
export function markProductRootCreated(operation, product) { const next = { ...operation, root: { state: 'created', id: product.id } }; write(next); return next }
export function markProductRootRejected(operation) { const next = { ...operation, root: { state: 'rejected' } }; write(next); return next }
export function markProductChildPending(operation, index) { const children = [...(operation.children || [])]; children[index] = { state: 'pending' }; const next = { ...operation, children }; write(next); return next }
export function markProductChildRejected(operation, index) { const children = [...(operation.children || [])]; children[index] = { state: 'rejected' }; const next = { ...operation, children }; write(next); return next }
export function markProductChildCreated(operation, index, product) { const children = [...(operation.children || [])]; children[index] = { state: 'created', id: product.id }; const next = { ...operation, children }; write(next); return next }
export function clearProductCreateOperation() { write(null) }
