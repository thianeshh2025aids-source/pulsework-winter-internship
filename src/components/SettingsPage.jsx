import { useEffect, useState } from 'react'

const defaultSettings = {
  displayName: 'My workspace',
  emailNotifications: true,
  weeklyDigest: false,
}

function readSettings() {
  try {
    const saved = globalThis.localStorage?.getItem('pulseworks-settings')
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings
  } catch {
    return defaultSettings
  }
}

function SettingsPage() {
  const [settings, setSettings] = useState(readSettings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return
    const timeoutId = globalThis.setTimeout(() => setSaved(false), 2500)
    return () => globalThis.clearTimeout(timeoutId)
  }, [saved])

  const updateSetting = (event) => {
    const { name, type, checked, value } = event.target
    setSettings((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const saveSettings = (event) => {
    event.preventDefault()
    globalThis.localStorage?.setItem('pulseworks-settings', JSON.stringify(settings))
    setSaved(true)
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE PREFERENCES</p>
          <h1>Settings</h1>
          <p className="welcome-copy">Manage your workspace experience.</p>
        </div>
      </div>

      <form className="settings-card" onSubmit={saveSettings}>
        <div className="settings-section">
          <h2>Profile</h2>
          <p>Personalize how this workspace appears.</p>
          <label className="form-label" htmlFor="display-name">Workspace name</label>
          <input
            id="display-name"
            name="displayName"
            value={settings.displayName}
            onChange={updateSetting}
            maxLength="40"
          />
        </div>
        <div className="settings-section">
          <h2>Notifications</h2>
          <p>Choose which updates you want to receive.</p>
          <label className="toggle-row">
            <span><strong>Email notifications</strong><small>Task reminders and important updates</small></span>
            <input type="checkbox" name="emailNotifications" checked={settings.emailNotifications} onChange={updateSetting} />
          </label>
          <label className="toggle-row">
            <span><strong>Weekly digest</strong><small>A summary of your workspace progress</small></span>
            <input type="checkbox" name="weeklyDigest" checked={settings.weeklyDigest} onChange={updateSetting} />
          </label>
        </div>
        <div className="form-actions">
          {saved && <span className="save-confirmation" role="status">Settings saved</span>}
          <button className="primary-button" type="submit">Save changes</button>
        </div>
      </form>
    </div>
  )
}

export default SettingsPage
