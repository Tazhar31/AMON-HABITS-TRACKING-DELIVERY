import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'

export default function ProfileDialog({ profile, onSave, onClose }) {
  const nameRef = useRef(null)
  const { closing, close, dialogRef } = useDialogBehavior(onClose, nameRef)
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (closing) return
    const name = displayName.trim()
    if (!name) {
      setError('Display name cannot be empty.')
      return
    }
    onSave(name)
    close()
  }

  return (
    <div
      className={`modal-backdrop ${closing ? 'modal-closing' : ''}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <form
        ref={dialogRef}
        className={`modal ${closing ? 'modal-panel-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-dialog-title"
        aria-describedby="profile-dialog-description"
        tabIndex={-1}
        onSubmit={submit}
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="panel-eyebrow">Local personalization</p>
            <h2 className="mt-1 text-xl font-semibold" id="profile-dialog-title">Your profile</h2>
          </div>
          <button type="button" className="icon-button" onClick={close} aria-label="Close profile settings" disabled={closing}><X size={18} /></button>
        </div>
        <p className="mb-5 text-xs leading-5 text-secondary" id="profile-dialog-description">Your display name is stored in this browser only. Amon does not provide sign-in or cloud profiles.</p>
        <label className="form-label" htmlFor="edit-profile-name">Display name</label>
        <input
          ref={nameRef}
          id="edit-profile-name"
          className="form-input"
          autoComplete="name"
          maxLength={60}
          autoFocus
          value={displayName}
          onChange={(event) => {
            setDisplayName(event.target.value)
            if (error) setError('')
          }}
        />
        {error && <p className="mt-2 text-xs text-danger" role="alert">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="secondary-button" onClick={close} disabled={closing}>Cancel</button>
          <button type="submit" className="primary-button" disabled={closing}>Save profile</button>
        </div>
      </form>
    </div>
  )
}
