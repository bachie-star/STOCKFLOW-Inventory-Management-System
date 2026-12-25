export const STORAGE_KEY = 'stockflow.app-data'
export const STORAGE_VERSION = 1

export const defaultSettings = {
  businessName: '',
  businessEmail: '',
  phoneNumber: '',
  businessAddress: '',
  currency: 'USD',
  defaultReorderLevel: 10,
  lowStockWarnings: true,
  dateFormat: 'locale',
}

function isProductList(value) {
  return Array.isArray(value) && value.every((product) => (
    product && typeof product === 'object' &&
    Number.isFinite(product.id) && typeof product.name === 'string' &&
    typeof product.sku === 'string' && Number.isFinite(product.purchasePrice) &&
    Number.isFinite(product.sellingPrice) && Number.isFinite(product.quantity) &&
    Number.isFinite(product.reorderLevel)
  ))
}

function isSalesHistory(value) {
  return Array.isArray(value) && value.every((sale) => (
    sale && typeof sale === 'object' && typeof sale.id === 'string' &&
    Array.isArray(sale.items) && sale.items.every((item) => (
      item && Number.isFinite(item.productId) && typeof item.productName === 'string' &&
      typeof item.sku === 'string' && Number.isFinite(item.unitPrice) &&
      Number.isInteger(item.quantity) && item.quantity > 0 && Number.isFinite(item.subtotal)
    )) && Number.isFinite(sale.total) && (sale.date === undefined || typeof sale.date === 'string')
  ))
}

function isStockHistory(value) {
  return Array.isArray(value) && value.every((entry) => (
    entry && typeof entry === 'object' && Number.isFinite(entry.id) &&
    typeof entry.productName === 'string' && Number.isFinite(entry.quantity) &&
    (entry.adjustmentType === 'Add' || entry.adjustmentType === 'Remove') &&
    typeof entry.reason === 'string' && typeof entry.date === 'string'
  ))
}

function isSettings(value) {
  return value && typeof value === 'object' &&
    typeof value.businessName === 'string' && typeof value.businessEmail === 'string' &&
    typeof value.phoneNumber === 'string' && typeof value.businessAddress === 'string' &&
    ['USD', 'EUR', 'GBP', 'GMD'].includes(value.currency) &&
    Number.isInteger(value.defaultReorderLevel) && value.defaultReorderLevel >= 0 &&
    typeof value.lowStockWarnings === 'boolean' && typeof value.dateFormat === 'string'
}

export function loadAppData(defaultProducts) {
  const defaults = {
    products: defaultProducts,
    stockHistory: [],
    salesHistory: [],
    settings: defaultSettings,
  }

  try {
    const savedValue = window.localStorage.getItem(STORAGE_KEY)
    if (!savedValue) return { data: defaults, loaded: false }

    const saved = JSON.parse(savedValue)
    if (!saved || saved.version !== STORAGE_VERSION || !saved.data || typeof saved.data !== 'object') {
      return { data: defaults, loaded: false }
    }

    const data = saved.data
    return {
      data: {
        products: isProductList(data.products) ? data.products : defaults.products,
        stockHistory: isStockHistory(data.stockHistory) ? data.stockHistory : defaults.stockHistory,
        salesHistory: isSalesHistory(data.salesHistory) ? data.salesHistory : defaults.salesHistory,
        settings: isSettings(data.settings) ? data.settings : defaults.settings,
      },
      loaded: true,
    }
  } catch {
    return { data: defaults, loaded: false }
  }
}

export function saveAppData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, data }))
    return true
  } catch {
    return false
  }
}
