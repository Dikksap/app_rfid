import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Loader2, TriangleAlert } from 'lucide-react'

// Dialog konfirmasi pengganti window.confirm agar aksesibel dan konsisten.
function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null)
  const stateRef = useRef({ busy, onCancel })
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    stateRef.current = { busy, onCancel }
  }, [busy, onCancel])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const previous = document.activeElement
    cancelRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !stateRef.current.busy) {
        stateRef.current.onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      if (previous instanceof HTMLElement) {
        previous.focus()
      }
    }
  }, [open])

  if (!open) {
    return null
  }

  function handleOverlay(event) {
    if (event.target === event.currentTarget && !busy) {
      onCancel()
    }
  }

  return createPortal(
    <div className="dialog" role="presentation" onMouseDown={handleOverlay}>
      <div className="dialog__panel" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}>
        <span className={`dialog__icon${tone === 'danger' ? ' dialog__icon--danger' : ''}`} aria-hidden="true">
          <TriangleAlert className="icon" />
        </span>
        <h2 className="dialog__title" id={titleId}>
          {title}
        </h2>
        {description ? (
          <p className="dialog__description" id={descriptionId}>
            {description}
          </p>
        ) : null}
        <div className="dialog__actions">
          <button type="button" className="button button--ghost" ref={cancelRef} onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`button ${tone === 'danger' ? 'button--danger' : 'button--primary'}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? <Loader2 className="icon spinner" aria-hidden="true" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ConfirmDialog
