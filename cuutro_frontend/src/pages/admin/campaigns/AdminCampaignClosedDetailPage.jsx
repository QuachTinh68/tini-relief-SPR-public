import '../../../components/common/common.css'
import '../../../features/admin/campaigns/styles/adminCampaignShell.css'
import '../../../components/history/ui/campaign-closed/closedCampaign.css'
import '../../../components/history/ui/campaign-closed/report.css'

import CampaignClosedContainer from '../../../features/history/campaign-closed/CampaignClosedContainer'

export default function AdminCampaignClosedDetailPage({ campaignId }) {
  return (
    <div className="admin-campaign-shell">
      <div className="page">
        <CampaignClosedContainer campaignId={campaignId} variant="admin" />
      </div>
    </div>
  )
}

