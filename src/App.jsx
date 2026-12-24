import Sidebar from './components/Sidebar.jsx'
import StatCard from './components/StatCard.jsx'
import './App.css'

// Illustrative values only; these are not connected to inventory data.
const sampleStatistics = [
  { title: 'Total Products', value: '248', description: 'Illustrative product count', icon: '▣' },
  { title: 'Stock Value', value: '$18,420', description: 'Illustrative inventory value', icon: '$' },
  { title: 'Low Stock Items', value: '12', description: 'Illustrative items to review', icon: '!' },
  { title: "Today's Sales", value: '$1,280', description: 'Illustrative daily sales', icon: '↗' },
]

function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main" aria-label="Main content">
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
            {sampleStatistics.map((statistic) => (
              <StatCard key={statistic.title} {...statistic} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
