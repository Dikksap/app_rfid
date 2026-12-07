import { useNavigate } from 'react-router-dom'
import OverviewTab from '../components/OverviewTab.jsx'
import { useRfid } from '../components/rfidContext.js'

function OverviewPage() {
  const { snapshot } = useRfid()
  const navigate = useNavigate()

  return (
    <OverviewTab
      snapshot={snapshot}
      refreshKey={snapshot.lastScan?.time ?? ''}
      onOpenData={() => navigate('/data-helm')}
    />
  )
}

export default OverviewPage
