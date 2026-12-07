import MasterDataPanel from '../components/MasterDataPanel.jsx'

function MasterDataPage() {
  return (
    <div className="master-grid">
      <MasterDataPanel kind="warna" title="Warna" maxLength={50} />
      <MasterDataPanel kind="varian" title="Varian" maxLength={100} />
    </div>
  )
}

export default MasterDataPage
