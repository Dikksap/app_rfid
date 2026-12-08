import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import HelmDataTab from '../components/HelmDataTab.jsx'
import HelmResumeTab from '../components/HelmResumeTab.jsx'
import { useRfid } from '../components/rfidContext.js'
import { tabTransition } from '../lib/motion.js'

const TABS = [
  { id: 'data', label: 'Data helm' },
  { id: 'resume', label: 'Resume per produk' },
]

function HelmDataPage() {
  const { snapshot } = useRfid()
  const [tab, setTab] = useState('data')
  // revision naik setiap ada scan_log/helm baru, termasuk dari browser lain.
  const refreshKey = snapshot.revision

  return (
    <>
      <div className="tabs tabs--page" role="group" aria-label="Tampilan data helm">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            className={`tabs__button${tab === item.id ? ' tabs__button--active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} className="tab-pane" {...tabTransition}>
          {tab === 'data' ? (
            <HelmDataTab refreshKey={refreshKey} />
          ) : (
            <HelmResumeTab refreshKey={refreshKey} />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default HelmDataPage
