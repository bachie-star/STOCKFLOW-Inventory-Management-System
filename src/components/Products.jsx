import { useMemo, useState } from 'react'
import './Products.css'
import { formatCurrency } from '../utils/currency.js'

export const initialProducts = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', sku: 'EL-WM-001', purchasePrice: 12.5, sellingPrice: 24.99, quantity: 32, reorderLevel: 10 },
  { id: 2, name: 'Notebook A5', category: 'Office Supplies', sku: 'OF-NA-014', purchasePrice: 2.2, sellingPrice: 4.5, quantity: 8, reorderLevel: 12 },
  { id: 3, name: 'Desk Lamp', category: 'Home & Office', sku: 'HO-DL-032', purchasePrice: 18, sellingPrice: 34.95, quantity: 15, reorderLevel: 5 },
]

const emptyForm = {
  name: '', category: '', sku: '', purchasePrice: '', sellingPrice: '', quantity: '', reorderLevel: '',
}

const fields = [
  { name: 'name', label: 'Product name', type: 'text' },
  { name: 'category', label: 'Category', type: 'text' },
  { name: 'sku', label: 'SKU', type: 'text' },
  { name: 'purchasePrice', label: 'Purchase price', type: 'number', min: '0', step: '0.01' },
  { name: 'sellingPrice', label: 'Selling price', type: 'number', min: '0', step: '0.01' },
  { name: 'quantity', label: 'Quantity', type: 'number', min: '0', step: '1' },
  { name: 'reorderLevel', label: 'Reorder level', type: 'number', min: '0', step: '1' },
]

function Products({ products, onProductsChange, currency = 'USD' }) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  const categories = [...new Set(products.map((product) => product.category))]
  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.sku}`.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'All categories' || product.category === categoryFilter
    return matchesSearch && matchesCategory
  }), [products, search, categoryFilter])

  function openNewProductForm() {
    setForm(emptyForm)
    setEditingId(null)
    setIsFormOpen(true)
  }

  function editProduct(product) {
    setForm({
      name: product.name,
      category: product.category,
      sku: product.sku,
      purchasePrice: String(product.purchasePrice),
      sellingPrice: String(product.sellingPrice),
      quantity: String(product.quantity),
      reorderLevel: String(product.reorderLevel),
    })
    setEditingId(product.id)
    setIsFormOpen(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const productDetails = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      sku: form.sku.trim(),
      purchasePrice: Number(form.purchasePrice),
      sellingPrice: Number(form.sellingPrice),
      quantity: Number(form.quantity),
      reorderLevel: Number(form.reorderLevel),
    }

    if (editingId !== null) {
      onProductsChange((current) => current.map((product) => (
        product.id === editingId ? { ...product, ...productDetails } : product
      )))
    } else {
      onProductsChange((current) => [...current, { id: Date.now(), ...productDetails }])
    }

    setIsFormOpen(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  function deleteProduct(product) {
    if (window.confirm(`Delete “${product.name}”?`)) {
      onProductsChange((current) => current.filter((item) => item.id !== product.id))
    }
  }

  return (
    <section className="products-page" aria-labelledby="products-title">
      <header className="products-header">
        <div>
          <p className="eyebrow">Inventory workspace</p>
          <h1 id="products-title">Products</h1>
          <p>View and manage your product catalogue.</p>
        </div>
        <button className="primary-button" type="button" onClick={openNewProductForm}>+ Add Product</button>
      </header>

      <section className="products-panel" aria-label="Product list">
        <div className="product-toolbar">
          <label className="search-control">
            <span>Search products</span>
            <input
              type="search"
              placeholder="Search by name or SKU"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="filter-control">
            <span>Category</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option>All categories</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
        </div>

        <div className="table-scroll">
          <table className="products-table">
            <thead>
              <tr>
                <th scope="col">Product ID</th><th scope="col">Product</th><th scope="col">Category</th>
                <th scope="col">SKU</th><th className="numeric-cell" scope="col">Purchase price</th><th className="numeric-cell" scope="col">Selling price</th>
                <th className="numeric-cell" scope="col">Quantity</th><th className="numeric-cell" scope="col">Reorder level</th><th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td>PR-{String(product.id).padStart(4, '0')}</td><td className="product-name">{product.name}</td>
                  <td>{product.category}</td><td>{product.sku}</td><td className="numeric-cell">{formatCurrency(product.purchasePrice, currency)}</td>
                  <td className="numeric-cell">{formatCurrency(product.sellingPrice, currency)}</td><td className="numeric-cell">
                    {product.quantity <= product.reorderLevel && <span className="product-low-stock-badge">Low stock</span>}
                    <span>{product.quantity}</span>
                  </td><td className="numeric-cell">{product.reorderLevel}</td>
                  <td className="product-actions">
                    <button type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`}>Edit</button>
                    <button type="button" onClick={() => deleteProduct(product)} aria-label={`Delete ${product.name}`}>Delete</button>
                  </td>
                </tr>
              ))}
              {visibleProducts.length === 0 && (
                <tr><td className="empty-results" colSpan="9">No products match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="sample-note">Sample product records are stored in memory for this preview.</p>
      </section>

      {isFormOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">Product details</p>
                <h2 id="product-form-title">{editingId === null ? 'Add product' : 'Edit product'}</h2>
              </div>
              <button className="modal-close" type="button" onClick={() => setIsFormOpen(false)} aria-label="Close form">×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">
                {fields.map((field) => (
                  <label className="form-field" key={field.name}>
                    <span>{field.label} <span className="required-mark">*</span></span>
                    <input
                      required
                      name={field.name}
                      type={field.type}
                      min={field.min}
                      step={field.step}
                      value={form[field.name]}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                    />
                  </label>
                ))}
              </div>
              <div className="modal-actions">
                <button className="secondary-button" type="button" onClick={() => setIsFormOpen(false)}>Cancel</button>
                <button className="primary-button" type="submit">{editingId === null ? 'Add product' : 'Save changes'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

export default Products
