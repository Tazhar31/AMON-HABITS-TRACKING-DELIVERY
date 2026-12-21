import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

export default function ProfileSetup({ onSave }) {
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const name = displayName.trim()
    if (!name) {
      setError('Enter a display name to continue.')
      return
    }
    onSave(name)
  }

  return (
    <main className="setup-page">
      <form className="setup-card" onSubmit={submit}>
        <div className="setup-brand"><span className="brand-mark">A</span><span>Amon</span></div>
        <p className="panel-eyebrow mt-9">A more personal workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome to Amon.</h1>
        <p className="mt-3 text-sm leading-6 text-secondary">Choose a display name for your habit dashboard. You can update it any time.</p>
        <label className="form-label mt-7" htmlFor="profile-display-name">Display name</label>
        <input
          id="profile-display-name"
          className="form-input"
          autoComplete="name"
          maxLength={60}
          value={displayName}
          onChange={(event) => {
            setDisplayName(event.target.value)
            if (error) setError('')
          }}
          placeholder="Your name"
          autoFocus
        />
        {error && <p className="mt-2 text-xs text-danger" role="alert">{error}</p>}
        <button type="submit" className="primary-button mt-5 w-full">
          Continue to dashboard <ArrowRight size={15} />
        </button>
        <p className="setup-disclaimer">This profile is saved only in this browser. It is not a login or secure account.</p>
      </form>
    </main>
  )
}
