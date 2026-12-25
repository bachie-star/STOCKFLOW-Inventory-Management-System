import './Reports.css'
import { formatCurrency } from '../utils/currency.js'
import { formatTransactionDate, getTransactionDateLabel, parseTransactionDate } from '../utils/dates.js'

function getStockStatus(product) {
  if (product.quantity === 0) return 'out'
  if (product.quantity <= product.reorderLevel) return 'low'
  return 'in'
}

function Reports({ products, salesHistory, currency = 'USD', dateFormat = 'locale' }) {
  const totalRevenue = salesHistory.reduce((total, sale) => total + sale.total, 0)
  const transactionCount = salesHistory.length
  const averageTransaction = transactionCount ? totalRevenue / transactionCount : 0

  const revenueByDate = salesHistory.reduce((totals, sale) => {
    const saleDate = parseTransactionDate(sale.date)
    const key = saleDate
      ? `${saleDate.getFullYear()}-${String(saleDate.getMonth() + 1).padStart(2, '0')}-${String(saleDate.getDate()).padStart(2, '0')}`
      : 'unknown-date'
    const existing = totals[key] || { label: getTransactionDateLabel(sale.date, dateFormat), amount: 0, timestamp: saleDate?.getTime() ?? 0 }
    totals[key] = { ...existing, amount: existing.amount + sale.total }
    return totals
  }, {})
  const revenueTrend = Object.values(revenueByDate).sort((a, b) => a.timestamp - b.timestamp).slice(-7)
  const maxRevenue = Math.max(...revenueTrend.map((item) => item.amount), 1)

  const productSales = salesHistory.reduce((totals, sale) => {
    sale.items.forEach((item) => {
      const existing = totals[item.productId] || { name: item.productName, quantity: 0, revenue: 0 }
      totals[item.productId] = { ...existing, quantity: existing.quantity + item.quantity, revenue: existing.revenue + item.subtotal }
    })
    return totals
  }, {})
  const bestSellingProducts = Object.values(productSales).sort((a, b) => b.quantity - a.quantity).slice(0, 5)
  const maxSoldQuantity = Math.max(...bestSellingProducts.map((item) => item.quantity), 1)

  const stockCounts = products.reduce((counts, product) => {
    counts[getStockStatus(product)] += 1
    return counts
  }, { in: 0, low: 0, out: 0 })
  const stockTotal = products.length
  const inPercent = stockTotal ? (stockCounts.in / stockTotal) * 100 : 0
  const lowPercent = stockTotal ? (stockCounts.low / stockTotal) * 100 : 0
  const distributionStyle = { '--in-percent': `${inPercent}%`, '--low-percent': `${lowPercent}%` }

  return (
    <section className="reports-page" aria-labelledby="reports-title">
      <header className="reports-header">
        <div><p className="eyebrow">Business overview</p><h1 id="reports-title">Reports</h1><p>Sales performance and current inventory at a glance.</p></div>
      </header>

      <section className="report-metrics" aria-label="Sales overview">
        <article className="report-metric"><span>Total sales revenue</span><strong>{formatCurrency(totalRevenue, currency)}</strong><small>From completed transactions</small></article>
        <article className="report-metric"><span>Completed transactions</span><strong>{transactionCount}</strong><small>Recorded sales</small></article>
        <article className="report-metric"><span>Average transaction</span><strong>{formatCurrency(averageTransaction, currency)}</strong><small>{transactionCount ? 'Revenue divided by transactions' : 'No transactions yet'}</small></article>
      </section>

      <section className="reports-chart-grid" aria-label="Sales analytics">
        <article className="report-panel">
          <div className="report-panel-heading"><div><h2>Revenue over time</h2><p>Revenue by transaction date</p></div></div>
          {revenueTrend.length ? (
            <div className="revenue-chart" role="img" aria-label="Bar chart showing revenue by transaction date">
              {revenueTrend.map(({ label, amount, timestamp }) => <div className="revenue-column" key={`${label}-${timestamp}`} title={`${label}: ${formatCurrency(amount, currency)}`}>
                <span className="revenue-bar-value">{formatCurrency(amount, currency)}</span>
                <div className="revenue-bar-track"><span className="revenue-bar" style={{ height: `${Math.max((amount / maxRevenue) * 100, 4)}%` }} /></div>
                <span className="revenue-date">{label}</span>
              </div>)}
            </div>
          ) : <p className="report-empty">Revenue trends will appear after the first completed sale.</p>}
        </article>

        <article className="report-panel">
          <div className="report-panel-heading"><div><h2>Best-selling products</h2><p>Ranked by units sold</p></div></div>
          {bestSellingProducts.length ? <div className="best-sellers">{bestSellingProducts.map((item) => <div className="best-seller-row" key={item.name}>
            <div className="best-seller-label"><strong>{item.name}</strong><span>{item.quantity} units · {formatCurrency(item.revenue, currency)}</span></div>
            <div className="best-seller-track"><span style={{ width: `${(item.quantity / maxSoldQuantity) * 100}%` }} /></div>
          </div>)}</div> : <p className="report-empty">Product sales will appear after the first completed sale.</p>}
        </article>
      </section>

      <section className="reports-lower-grid" aria-label="Inventory analytics and recent transactions">
        <article className="report-panel inventory-distribution-panel">
          <div className="report-panel-heading"><div><h2>Inventory distribution</h2><p>Products by current stock status</p></div></div>
          {stockTotal ? <div className="distribution-content">
            <div className="distribution-ring" style={distributionStyle} role="img" aria-label={`${stockCounts.in} in stock, ${stockCounts.low} low stock, ${stockCounts.out} out of stock`}><span>{stockTotal}<small>products</small></span></div>
            <ul className="distribution-legend">
              <li><span className="legend-swatch in-stock-swatch" />In Stock <strong>{stockCounts.in}</strong></li>
              <li><span className="legend-swatch low-stock-swatch" />Low Stock <strong>{stockCounts.low}</strong></li>
              <li><span className="legend-swatch out-stock-swatch" />Out of Stock <strong>{stockCounts.out}</strong></li>
              <li className="stock-unit-total">Total stock units <strong>{products.reduce((total, product) => total + product.quantity, 0)}</strong></li>
            </ul>
          </div> : <p className="report-empty">Add products to see inventory distribution.</p>}
        </article>

        <article className="report-panel recent-transactions-panel">
          <div className="report-panel-heading"><div><h2>Recent transactions</h2><p>Latest completed sales</p></div></div>
          {salesHistory.length ? <div className="recent-transactions">{salesHistory.slice(0, 5).map((sale) => <div className="recent-transaction" key={sale.id}>
            <div><strong>{sale.id}</strong><time>{formatTransactionDate(sale.date, dateFormat)}</time><p>{sale.items.map((item) => `${item.productName} × ${item.quantity}`).join(', ')}</p></div>
            <strong className="transaction-amount">{formatCurrency(sale.total, currency)}</strong>
          </div>)}</div> : <p className="report-empty">Completed sales will appear here.</p>}
        </article>
      </section>
    </section>
  )
}

export default Reports
