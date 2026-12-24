function StatCard({ title, value, description, icon }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <h2 className="stat-card-title">{title}</h2>
        <span className="stat-card-icon" aria-hidden="true">{icon}</span>
      </div>
      <p className="stat-card-value">{value}</p>
      <p className="stat-card-description">{description}</p>
    </article>
  )
}

export default StatCard
