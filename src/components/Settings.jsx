import { useEffect, useState } from 'react'
import './Settings.css'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Settings({ settings, onUpdateSettings }) {
  const [form, setForm] = useState(settings)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  useEffect(() => {
    setForm(settings)
  }, [settings])

  function updateField(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setFeedback({ type: '', message: '' })
  }

  function saveSettings(event) {
    event.preventDefault()
    const email = form.businessEmail.trim()
    const reorderLevel = Number(form.defaultReorderLevel)

    if (email && !emailPattern.test(email)) {
      setFeedback({ type: 'error', message: 'Enter a valid business email address.' })
      return
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      setFeedback({ type: 'error', message: 'Default reorder level must be a whole number of zero or more.' })
      return
    }

    onUpdateSettings({
      ...form,
      businessName: form.businessName.trim(),
      businessEmail: email,
      phoneNumber: form.phoneNumber.trim(),
      businessAddress: form.businessAddress.trim(),
      defaultReorderLevel: reorderLevel,
    })
    setFeedback({ type: 'success', message: 'Settings saved for this session.' })
  }

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <header className="settings-header">
        <div><p className="eyebrow">Preferences</p><h1 id="settings-title">Settings</h1><p>Manage your business details and StockFlow preferences.</p></div>
      </header>

      <form className="settings-form" onSubmit={saveSettings} noValidate>
        <section className="settings-section" aria-labelledby="business-settings-title">
          <div className="settings-section-heading"><h2 id="business-settings-title">Business information</h2><p>Details associated with your business.</p></div>
          <div className="settings-fields-grid">
            <label className="settings-field"><span>Business name</span><input name="businessName" type="text" value={form.businessName} onChange={updateField} /></label>
            <label className="settings-field"><span>Business email</span><input name="businessEmail" type="email" value={form.businessEmail} onChange={updateField} placeholder="name@example.com" /></label>
            <label className="settings-field"><span>Phone number</span><input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={updateField} /></label>
            <label className="settings-field"><span>Business address</span><textarea name="businessAddress" rows="3" value={form.businessAddress} onChange={updateField} /></label>
          </div>
        </section>

        <section className="settings-section" aria-labelledby="currency-settings-title">
          <div className="settings-section-heading"><h2 id="currency-settings-title">Currency preference</h2><p>Choose the currency used to display monetary values.</p></div>
          <label className="settings-field settings-short-field"><span>Display currency</span><select name="currency" value={form.currency} onChange={updateField}><option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British Pound</option><option value="GMD">GMD — Gambian Dalasi</option></select></label>
          <p className="settings-note">Values are stored in USD. Display conversions use illustrative reference rates, not live exchange rates; stored prices and transactions are unchanged.</p>
        </section>

        <section className="settings-section" aria-labelledby="inventory-settings-title">
          <div className="settings-section-heading"><h2 id="inventory-settings-title">Inventory preferences</h2><p>Set a default level for future inventory setup and alerts.</p></div>
          <label className="settings-field settings-short-field"><span>Default reorder level</span><input name="defaultReorderLevel" type="number" min="0" step="1" value={form.defaultReorderLevel} onChange={updateField} /></label>
          <label className="settings-toggle"><input name="lowStockWarnings" type="checkbox" checked={form.lowStockWarnings} onChange={updateField} /><span><strong>Low-stock warnings</strong><small>Show a preference for warning when stock reaches its reorder level.</small></span></label>
        </section>

        <section className="settings-section" aria-labelledby="app-settings-title">
          <div className="settings-section-heading"><h2 id="app-settings-title">Application preferences</h2><p>Simple display options for this session.</p></div>
          <label className="settings-field settings-short-field"><span>Date format</span><select name="dateFormat" value={form.dateFormat} onChange={updateField}><option value="locale">Use browser locale</option><option value="MM/DD/YYYY">MM/DD/YYYY</option><option value="DD/MM/YYYY">DD/MM/YYYY</option></select></label>
        </section>

        <footer className="settings-actions">
          <p className={`settings-feedback ${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>
          <button className="primary-button" type="submit">Save settings</button>
        </footer>
      </form>
    </section>
  )
}

export default Settings
