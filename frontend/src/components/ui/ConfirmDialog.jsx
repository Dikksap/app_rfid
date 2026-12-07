import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Loader2, TriangleAlert } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { DURATION_ENTER, DURATION_EXIT, EASE_ENTER, EASE_EXIT } from '../../lib/motion.js'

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

  function handleOverlay(event) {
    if (event.target === event.currentTarget && !busy) {
      onCancel()
    }
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="dialog"
          role="presentation"
          onMouseDown={handleOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } }}
          transition={{ duration: DURATION_ENTER, ease: EASE_ENTER }}
        >
          <motion.div
            className="dialog__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } }}
            transition={{ duration: DURATION_ENTER, ease: EASE_ENTER }}
          >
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
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}

export default ConfirmDialog
