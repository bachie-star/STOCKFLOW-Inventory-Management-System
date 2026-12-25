import Sidebar from './components/Sidebar.jsx'
import StatCard from './components/StatCard.jsx'
import Products, { initialProducts } from './components/Products.jsx'
import Inventory from './components/Inventory.jsx'
import Sales from './components/Sales.jsx'
import Reports from './components/Reports.jsx'
import Settings from './components/Settings.jsx'
import { formatCurrency } from './utils/currency.js'
import './App.css'
import { useEffect, useState } from 'react'
import { loadAppData, saveAppData } from './utils/storage.js'

// Illustrative values only; these are not connected to inventory data.
const sampleStatistics = [
  { title: 'Total Products', value: '248', description: 'Illustrative product count', icon: '▣' },
  { title: 'Stock Value', value: 18420, description: 'Illustrative inventory value', icon: '$' },
  { title: 'Low Stock Items', value: '12', description: 'Illustrative items to review', icon: '!' },
  { title: "Today's Sales", value: 1280, description: 'Illustrative daily sales', icon: '↗' },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [loadedState] = useState(() => loadAppData(initialProducts))
  const [appData, setAppData] = useState(loadedState.data)
  const [shouldPersist, setShouldPersist] = useState(false)
  const { products, stockHistory, salesHistory, settings } = appData

  useEffect(() => {
    if (shouldPersist) saveAppData(appData)
  }, [appData, shouldPersist])

  function updateProducts(nextProducts) {
    setShouldPersist(true)
    setAppData((current) => ({
      ...current,
      products: typeof nextProducts === 'function' ? nextProducts(current.products) : nextProducts,
    }))
  }

  function updateSettings(nextSettings) {
    setShouldPersist(true)
    setAppData((current) => ({
      ...current,
      settings: typeof nextSettings === 'function' ? nextSettings(current.settings) : nextSettings,
    }))
  }
  const lowStockItems = products.filter((product) => (
    product.quantity > 0 && product.quantity <= product.reorderLevel
  )).length

  function adjustStock({ productId, adjustmentType, quantity, reason }) {
    const product = products.find((item) => item.id === productId)
    if (!product) return

    updateProducts((current) => current.map((item) => item.id === productId
      ? { ...item, quantity: item.quantity + (adjustmentType === 'Add' ? quantity : -quantity) }
      : item))
    setShouldPersist(true)
    setAppData((current) => ({ ...current, stockHistory: [{
      id: Date.now(),
      productName: product.name,
      adjustmentType,
      quantity,
      reason,
      date: new Date().toLocaleString(),
    }, ...current.stockHistory] }))
  }

  function completeSale(items) {
    const soldByProduct = items.reduce((totals, item) => {
      totals[item.productId] = (totals[item.productId] || 0) + item.quantity
      return totals
    }, {})
    const hasInsufficientStock = products.some((product) => soldByProduct[product.id] > product.quantity)
    if (hasInsufficientStock) return false

    updateProducts((current) => current.map((product) => soldByProduct[product.id]
      ? { ...product, quantity: product.quantity - soldByProduct[product.id] }
      : product))
    setShouldPersist(true)
    setAppData((current) => ({ ...current, salesHistory: [{
      id: `SALE-${Date.now()}`,
      items,
      total: items.reduce((total, item) => total + item.subtotal, 0),
      date: new Date().toLocaleString(),
    }, ...current.salesHistory] }))
    return true
  }

  const dashboardStatistics = sampleStatistics.map((statistic) => {
    if (statistic.title === 'Low Stock Items') {
      return { ...statistic, value: String(lowStockItems), description: 'Based on shared product quantities' }
    }
    if (statistic.title === 'Stock Value' || statistic.title === "Today's Sales") {
      return { ...statistic, value: formatCurrency(statistic.value, settings.currency) }
    }
    return statistic
  })

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="app-main" aria-label="Main content">
        {activePage === 'Products' ? (
          <Products products={products} onProductsChange={updateProducts} currency={settings.currency} />
        ) : activePage === 'Inventory' ? (
          <Inventory products={products} history={stockHistory} onAdjustStock={adjustStock} />
        ) : activePage === 'Sales' ? (
          <Sales products={products} salesHistory={salesHistory} onCompleteSale={completeSale} currency={settings.currency} />
        ) : activePage === 'Reports' ? (
          <Reports products={products} salesHistory={salesHistory} currency={settings.currency} />
        ) : activePage === 'Settings' ? (
          <Settings settings={settings} onUpdateSettings={updateSettings} />
        ) : (
          <>
        <header className="page-header">
          <p className="eyebrow">StockFlow overview</p>
          <h1>Dashboard</h1>
          <p>Welcome to your inventory workspace.</p>
        </header>

        <section className="dashboard-overview" aria-labelledby="overview-heading">
          <div className="section-heading">
            <h2 id="overview-heading">Overview</h2>
            <p>Sample figures for layout preview only</p>
          </div>
          <div className="stats-grid">
            {dashboardStatistics.map((statistic) => (
              <StatCard key={statistic.title} {...statistic} />
            ))}
          </div>
        </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
