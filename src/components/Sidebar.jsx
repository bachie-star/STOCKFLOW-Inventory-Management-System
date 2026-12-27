import './Sidebar.css'
import { BarChart3, Boxes, LayoutDashboard, Menu, Package, Settings, ShoppingCart, X } from 'lucide-react'
import { useState } from 'react'

const navigationItems = [
  { label: 'Dashboard', Icon: LayoutDashboard },
  { label: 'Products', Icon: Package },
  { label: 'Inventory', Icon: Boxes },
  { label: 'Sales', Icon: ShoppingCart },
  { label: 'Reports', Icon: BarChart3 },
  { label: 'Settings', Icon: Settings },
]

function Sidebar({ activePage = 'Dashboard', onNavigate }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function handleNavigate(label) {
    onNavigate?.(label)
    setIsMenuOpen(false)
  }

  return (
    <aside className="sidebar" aria-label="StockFlow sidebar">
      <div className="sidebar-topbar">
        <a className="sidebar-brand" href="#dashboard" aria-label="StockFlow home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>Stock<span className="brand-accent">Flow</span></span>
        </a>
        <button
          className="sidebar-menu-button"
          type="button"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="stockflow-navigation"
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>

      <nav id="stockflow-navigation" className={`sidebar-navigation${isMenuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <p className="navigation-heading">WORKSPACE</p>
        <ul className="navigation-list">
          {navigationItems.map(({ label, Icon }) => {
            const isActive = label === activePage

            return (
              <li key={label}>
                <a
                  className={`navigation-link${isActive ? ' is-active' : ''}`}
                  href={`#${label.toLowerCase()}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={onNavigate ? (event) => {
                    event.preventDefault()
                    handleNavigate(label)
                  } : undefined}
                >
                  <Icon className="navigation-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                  {isActive && <span className="active-indicator" aria-hidden="true" />}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <footer className="sidebar-footer">
        <p>Inventory Management System</p>
        <span>StockFlow v1.0</span>
      </footer>
    </aside>
  )
}

export default Sidebar
