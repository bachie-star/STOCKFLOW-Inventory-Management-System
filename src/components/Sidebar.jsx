import './Sidebar.css'
import { BarChart3, Boxes, LayoutDashboard, Package, Settings, ShoppingCart } from 'lucide-react'

const navigationItems = [
  { label: 'Dashboard', Icon: LayoutDashboard },
  { label: 'Products', Icon: Package },
  { label: 'Inventory', Icon: Boxes },
  { label: 'Sales', Icon: ShoppingCart },
  { label: 'Reports', Icon: BarChart3 },
  { label: 'Settings', Icon: Settings },
]

function Sidebar({ activePage = 'Dashboard', onNavigate }) {
  return (
    <aside className="sidebar" aria-label="StockFlow sidebar">
      <a className="sidebar-brand" href="#dashboard" aria-label="StockFlow home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>Stock<span className="brand-accent">Flow</span></span>
      </a>

      <nav className="sidebar-navigation" aria-label="Main navigation">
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
                    onNavigate(label)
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
