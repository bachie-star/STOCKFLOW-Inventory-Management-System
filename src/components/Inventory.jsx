import { useState } from 'react'
import './Inventory.css'

function getStockStatus(product) {
  if (product.quantity === 0) return 'Out of Stock'
  if (product.quantity <= product.reorderLevel) return 'Low Stock'
  return 'In Stock'
}

function Inventory({ products, history, onAdjustStock }) {
  const [productId, setProductId] = useState('')
  const [adjustmentType, setAdjustmentType] = useState('Add')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const totalUnits = products.reduce((total, product) => total + product.quantity, 0)
  const inStockCount = products.filter((product) => product.quantity > 0).length
  const lowStockCount = products.filter((product) => product.quantity > 0 && product.quantity <= product.reorderLevel).length
  const outOfStockCount = products.filter((product) => product.quantity === 0).length

  function submitAdjustment(event) {
    event.preventDefault()
    const amount = Number(quantity)
    const selectedProduct = products.find((product) => product.id === Number(productId))

    if (!selectedProduct) {
      setError('Choose a product to adjust.')
      return
    }
    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Adjustment quantity must be a positive whole number.')
      return
    }
    if (!reason.trim()) {
      setError('Please provide a reason for this adjustment.')
      return
    }
    if (adjustmentType === 'Remove' && amount > selectedProduct.quantity) {
      setError(`Only ${selectedProduct.quantity} units are currently available.`)
      return
    }

    onAdjustStock({ productId: selectedProduct.id, adjustmentType, quantity: amount, reason: reason.trim() })
    setProductId('')
    setQuantity('')
    setReason('')
    setError('')
  }

  return (
    <section className="inventory-page" aria-labelledby="inventory-title">
      <header className="inventory-header">
        <div>
          <p className="eyebrow">Inventory workspace</p>
          <h1 id="inventory-title">Inventory</h1>
          <p>Monitor stock levels and record quantity adjustments.</p>
        </div>
      </header>

      <section className="inventory-summary" aria-label="Inventory summary">
        <article><span>Total stock units</span><strong>{totalUnits}</strong></article>
        <article><span>Products in stock</span><strong>{inStockCount}</strong></article>
        <article><span>Low-stock products</span><strong>{lowStockCount}</strong></article>
        <article><span>Out-of-stock products</span><strong>{outOfStockCount}</strong></article>
      </section>

      <section className="inventory-panel" aria-labelledby="stock-levels-title">
        <div className="inventory-section-title"><h2 id="stock-levels-title">Stock levels</h2><span>{products.length} products</span></div>
        <div className="table-scroll">
          <table className="inventory-table">
            <thead><tr><th scope="col">Product</th><th scope="col">SKU</th><th scope="col">Quantity</th><th scope="col">Reorder level</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {products.map((product) => {
                const status = getStockStatus(product)
                return <tr key={product.id}>
                  <td className="inventory-product-name">{product.name}</td><td>{product.sku}</td>
                  <td>{product.quantity}</td><td>{product.reorderLevel}</td>
                  <td><span className={`stock-badge ${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span></td>
                </tr>
              })}
              {products.length === 0 && <tr><td className="inventory-empty" colSpan="5">No products yet. Add products from the Products page.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="inventory-panel adjustment-panel" aria-labelledby="adjustment-title">
        <div className="inventory-section-title"><div><h2 id="adjustment-title">Adjust stock</h2><p>Record a stock change with a reason.</p></div></div>
        <form className="adjustment-form" onSubmit={submitAdjustment}>
          <label><span>Product</span><select required value={productId} onChange={(event) => setProductId(event.target.value)}><option value="">Select a product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}</select></label>
          <label><span>Adjustment</span><select value={adjustmentType} onChange={(event) => setAdjustmentType(event.target.value)}><option>Add</option><option>Remove</option></select></label>
          <label><span>Quantity</span><input required type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
          <label className="reason-field"><span>Reason</span><input required type="text" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. Delivery received" /></label>
          <button className="primary-button" type="submit">Apply adjustment</button>
        </form>
        {error && <p className="adjustment-error" role="alert">{error}</p>}
      </section>

      <section className="inventory-panel" aria-labelledby="history-title">
        <div className="inventory-section-title"><h2 id="history-title">Stock history</h2><span>{history.length} adjustments</span></div>
        <div className="table-scroll">
          <table className="inventory-table">
            <thead><tr><th scope="col">Date and time</th><th scope="col">Product</th><th scope="col">Adjustment</th><th scope="col">Quantity changed</th><th scope="col">Reason</th></tr></thead>
            <tbody>
              {history.map((item) => <tr key={item.id}><td>{item.date}</td><td className="inventory-product-name">{item.productName}</td><td>{item.adjustmentType}</td><td>{item.adjustmentType === 'Add' ? '+' : '−'}{item.quantity}</td><td>{item.reason}</td></tr>)}
              {history.length === 0 && <tr><td className="inventory-empty" colSpan="5">No stock adjustments have been recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default Inventory
