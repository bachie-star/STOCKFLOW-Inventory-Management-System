import './Sidebar.css'

const navigationItems = [
  { label: 'Dashboard', symbol: '▦' },
  { label: 'Products', symbol: '▣' },
  { label: 'Inventory', symbol: '▤' },
  { label: 'Sales', symbol: '↗' },
  { label: 'Reports', symbol: '▤' },
  { label: 'Settings', symbol: '⚙' },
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
          {navigationItems.map(({ label, symbol }) => {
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
                  <span className="navigation-icon" aria-hidden="true">{symbol}</span>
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
