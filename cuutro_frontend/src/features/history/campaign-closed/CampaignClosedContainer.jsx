import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import ClosedCampaignHero from '../../../components/history/ui/campaign-closed/ClosedCampaignHero'
import EvidenceTabContainer from './EvidenceTabContainer'
import ReportTabContainer from './ReportTabContainer'
import { queryKeys } from '../../common/queryKeys'
import { fetchAdminCampaignCloseoutSummary } from './api/closeoutApi'

export default function CampaignClosedContainer({ campaignId }) {
  const [tab, setTab] = useState('evidence')
  const q = useQuery({
    queryKey: queryKeys.admin.campaignCloseoutSummary(campaignId),
    queryFn: () => fetchAdminCampaignCloseoutSummary(campaignId),
    enabled: Boolean(campaignId),
  })

  if (q.isPending) return <p>Đang tải dữ liệu chiến dịch đã kết thúc…</p>
  if (q.isError) return <p>Không tải được dữ liệu. Vui lòng thử lại.</p>

  const header = q.data?.header
  const kpis = q.data?.kpis
  const financeByDay = q.data?.financeByDay || []
  const needsByKind = q.data?.needsByKind || []

  return (
    <>
      <ClosedCampaignHero header={header} kpis={kpis} financeByDay={financeByDay} needsByKind={needsByKind} />

      <div className="panel tabbar-wrap" style={{ marginTop: 16 }}>
        <div className="tabs tab-nav" style={{ padding: 16 }}>
          <button className={`tab ${tab === 'evidence' ? 'active' : ''}`} type="button" onClick={() => setTab('evidence')}>
            Ảnh / video bằng chứng
          </button>
          <button className={`tab ${tab === 'report' ? 'active' : ''}`} type="button" onClick={() => setTab('report')}>
            Xuất báo cáo & preview PDF
          </button>
        </div>
      </div>
      {tab === 'evidence' ? (
        <section className="panel tab-panel active">
          <EvidenceTabContainer campaignId={campaignId} />
        </section>
      ) : null}
      {tab === 'report' ? (
        <section className="panel tab-panel active">
          <ReportTabContainer campaignId={campaignId} />
        </section>
      ) : null}
    </>
  )
}

