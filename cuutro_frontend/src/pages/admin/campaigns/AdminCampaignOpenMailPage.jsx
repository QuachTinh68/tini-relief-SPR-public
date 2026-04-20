import { Link, useParams } from 'react-router-dom'

import AdminCampaignMailFormSection from '../../../features/admin/campaigns/components/campaign-mail/AdminCampaignMailFormSection'
import useAdminCampaignManage from '../../../features/admin/campaigns/hooks/useAdminCampaignManage'

import '../../../features/admin/campaigns/styles/adminCampaignShell.css'

const WIZARD_DEFAULT_MESSAGE =
  'Đề nghị đội vận hành và volunteer theo dõi tiến độ trong 48h đầu, cập nhật sao kê xác nhận theo quy trình.'

export default function AdminCampaignOpenMailPage() {
  const { campaignId } = useParams()

  const {
    loading,
    error,
    detail,
    sendNotification,
    sending,
    sendError,
    defaultWizardSubject,
  } = useAdminCampaignManage(campaignId)

  const campaign = detail?.campaign
  const yeu = detail?.yeuCau
  const needs = detail?.priorityNeeds || []
  const team = detail?.team || []
  const recipients = detail?.mailRecipients || []
  const status = detail?.campaign?.status || ''
  const canSendMail = String(status).toUpperCase() === 'FUNDRAISING_OPEN'

  return (
    <div className="admin-campaign-shell">
      <div className="page">
        <header className="topbar" style={{ justifyContent: 'flex-end' }}>
          <div className="actions nav-links">
            <Link to="/admin/campaigns" className="btn btn-light">
              Quay lại quản lý chiến dịch
            </Link>
            <Link to={`/admin/campaigns/${campaignId}`} className="btn btn-light">
              Quay lại chi tiết chiến dịch
            </Link>
          </div>
        </header>

        {error ? <div className="banner-error">{error}</div> : null}

        {!loading && !error && !canSendMail ? (
          <div className="layout">
            <div className="panel notice error">
              <strong>Chưa thể gửi thông báo mở chiến dịch.</strong>
              <p className="sub" style={{ marginTop: 8 }}>
                Chiến dịch phải ở trạng thái <strong>Đang mở</strong> (đã xác nhận mở từ màn chi tiết). Vui lòng mở chiến dịch trước, rồi chọn gửi email từ bước xác nhận.
              </p>
              <div className="toolbar" style={{ marginTop: 14 }}>
                <Link className="btn btn-primary-solid" to={`/admin/campaigns/${campaignId}`}>
                  Về chi tiết chiến dịch
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {!loading && !error && canSendMail ? (
          <section className="layout layout--wide">
            <AdminCampaignMailFormSection
              campaignId={campaignId}
              campaign={campaign}
              yeu={yeu}
              needs={needs}
              team={team}
              recipients={recipients}
              defaultSubject={defaultWizardSubject}
              defaultIntro={WIZARD_DEFAULT_MESSAGE}
              canSend={canSendMail}
              onSend={sendNotification}
              sending={sending}
              sendError={sendError}
              lastNotification={detail?.lastOpenNotification}
              flowStep="post-open"
            />
          </section>
        ) : null}

        {loading ? (
          <div className="panel">
            <p className="sub">Đang tải…</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
