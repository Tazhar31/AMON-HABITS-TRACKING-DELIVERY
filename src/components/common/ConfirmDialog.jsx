import { useRef } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'

export default function ConfirmDialog({ title, description, itemName, confirmLabel = 'Confirm', onConfirm, onClose }) {
  const cancelRef = useRef(null)
  const { closing, close, dialogRef } = useDialogBehavior(onClose, cancelRef)

  const confirm = () => {
    if (closing) return
    onConfirm()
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
      <section
        ref={dialogRef}
        className={`modal confirm-modal ${closing ? 'modal-panel-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        tabIndex={-1}
      >
        <div className="confirm-heading">
          <span className="confirm-icon"><AlertTriangle size={18} /></span>
          <div>
            <p className="panel-eyebrow">Please confirm</p>
            <h2 className="mt-1 text-xl font-semibold" id="confirm-dialog-title">{title}</h2>
          </div>
        </div>
        <p className="confirm-description" id="confirm-dialog-description">{description}</p>
        <p className="confirm-item-name">{itemName}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className="secondary-button" onClick={close} disabled={closing}>Cancel</button>
          <button type="button" className="danger-button" onClick={confirm} disabled={closing}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
