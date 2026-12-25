import { useState } from 'react'
import './Sales.css'
import { formatCurrency } from '../utils/currency.js'
import { formatTransactionDate } from '../utils/dates.js'

function Sales({ products, salesHistory, onCompleteSale, currency = 'USD', dateFormat = 'locale' }) {
  const [cart, setCart] = useState([])
  const [error, setError] = useState('')

  function addItem() {
    const availableProduct = products.find((product) => product.quantity > 0)
    if (!availableProduct) {
      setError('There are no products currently in stock to add to this sale.')
      return
    }
    setCart((current) => [...current, { productId: availableProduct.id, quantity: 1 }])
    setError('')
  }

  function updateItem(index, changes) {
    setCart((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item))
    setError('')
  }

  function completeSale() {
    if (cart.length === 0) {
      setError('Add at least one product before completing the sale.')
      return
    }

    const items = cart.map((item) => {
      const product = products.find((availableProduct) => availableProduct.id === Number(item.productId))
      return { ...item, product }
    })

    if (items.some((item) => !item.product || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) <= 0)) {
      setError('Choose a valid product and enter a positive whole number for every quantity.')
      return
    }

    const quantitiesByProduct = items.reduce((totals, item) => {
      totals[item.product.id] = (totals[item.product.id] || 0) + Number(item.quantity)
      return totals
    }, {})
    const insufficientProduct = products.find((product) => quantitiesByProduct[product.id] > product.quantity)
    if (insufficientProduct) {
      setError(`Not enough stock for ${insufficientProduct.name}. Available: ${insufficientProduct.quantity}.`)
      return
    }

    const saleItems = items.map(({ product, quantity }) => ({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      unitPrice: product.sellingPrice,
      quantity: Number(quantity),
      subtotal: product.sellingPrice * Number(quantity),
    }))
    onCompleteSale(saleItems)
    setCart([])
    setError('')
  }

  const cartItems = cart.map((item, index) => {
    const product = products.find((availableProduct) => availableProduct.id === Number(item.productId))
    return { ...item, index, product, subtotal: product ? product.sellingPrice * Number(item.quantity || 0) : 0 }
  })
  const grandTotal = cartItems.reduce((total, item) => total + item.subtotal, 0)

  return (
    <section className="sales-page" aria-labelledby="sales-title">
      <header className="sales-header">
        <div><p className="eyebrow">Transactions</p><h1 id="sales-title">Sales</h1><p>Create a sale and review completed transactions.</p></div>
      </header>

      <section className="sales-panel" aria-labelledby="new-sale-title">
        <div className="sales-panel-heading"><div><h2 id="new-sale-title">New sale</h2><p>Select products and quantities for this transaction.</p></div><button className="secondary-button" type="button" onClick={addItem}>+ Add product</button></div>
        <div className="sales-cart-scroll">
          <table className="sales-cart-table">
            <thead><tr><th scope="col">Product</th><th scope="col">Unit price</th><th scope="col">Available</th><th scope="col">Quantity</th><th scope="col">Subtotal</th><th scope="col">Action</th></tr></thead>
            <tbody>
              {cartItems.map(({ index, productId, quantity, product, subtotal }) => (
                <tr key={index}>
                  <td>
                    <select aria-label="Select product" value={productId} onChange={(event) => updateItem(index, { productId: Number(event.target.value) })}>
                      {products.filter((availableProduct) => availableProduct.quantity > 0).map((availableProduct) => <option key={availableProduct.id} value={availableProduct.id}>{availableProduct.name} ({availableProduct.sku})</option>)}
                    </select>
                  </td>
                  <td>{product ? formatCurrency(product.sellingPrice, currency) : '—'}</td><td>{product?.quantity ?? 0}</td>
                  <td><input aria-label="Quantity to sell" type="number" min="1" step="1" value={quantity} onChange={(event) => updateItem(index, { quantity: event.target.value })} /></td>
                  <td>{formatCurrency(subtotal, currency)}</td>
                  <td><button className="remove-sale-item" type="button" onClick={() => setCart((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Remove</button></td>
                </tr>
              ))}
              {cartItems.length === 0 && <tr><td className="sales-empty" colSpan="6">No items added. Use “Add product” to start a sale.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="sale-footer">
          <p className="sales-error" role={error ? 'alert' : undefined}>{error}</p>
          <div className="sale-total"><span>Grand total</span><strong>{formatCurrency(grandTotal, currency)}</strong></div>
          <button className="primary-button" type="button" onClick={completeSale}>Complete sale</button>
        </div>
      </section>

      <section className="sales-panel" aria-labelledby="sales-history-title">
        <div className="sales-panel-heading"><div><h2 id="sales-history-title">Sales history</h2><p>Completed transactions from this session.</p></div><span className="sales-count">{salesHistory.length} sales</span></div>
        <div className="sales-history-list">
          {salesHistory.length === 0 ? <p className="sales-history-empty">No completed sales yet.</p> : salesHistory.map((sale) => (
            <article className="sale-history-item" key={sale.id}>
              <div className="sale-history-summary"><div><h3>{sale.id}</h3><p>{formatTransactionDate(sale.date, dateFormat)}</p></div><strong>{formatCurrency(sale.total, currency)}</strong></div>
              <ul>{sale.items.map((item, index) => <li key={`${item.productId}-${index}`}><span>{item.productName} · {item.quantity} × {formatCurrency(item.unitPrice, currency)}</span><span>{formatCurrency(item.subtotal, currency)}</span></li>)}</ul>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}

export default Sales
