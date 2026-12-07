import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { DURATION_ENTER, DURATION_EXIT, EASE_ENTER, EASE_EXIT } from '../../lib/motion.js'
import { ToastContext } from './toastContext.js'

const TOAST_DURATION = 4000
const TONE_ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())
  const lastId = useRef(0)

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id)

    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }

    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    ({ tone = 'success', message }) => {
      lastId.current += 1
      const id = lastId.current

      setToasts((current) => [...current, { id, tone, message }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION),
      )
    },
    [dismiss],
  )

  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer))
      timers.current.clear()
    },
    [],
  )

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toast-stack" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = TONE_ICONS[toast.tone] ?? Info

            return (
              <motion.div
                key={toast.id}
                layout
                className={`toast toast--${toast.tone}`}
                role={toast.tone === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } }}
                transition={{ duration: DURATION_ENTER, ease: EASE_ENTER }}
              >
                <Icon className="icon toast__icon" aria-hidden="true" />
                <p className="toast__message">{toast.message}</p>
                <button
                  type="button"
                  className="icon-button icon-button--sm toast__close"
                  aria-label="Tutup notifikasi"
                  onClick={() => dismiss(toast.id)}
                >
                  <X className="icon icon--sm" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
