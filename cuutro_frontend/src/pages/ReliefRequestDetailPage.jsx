import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import logo from '../assets/images/logos/logo_KL_tn.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import { fetchRequestHistoryDetail } from '../features/request-history/api/requestHistoryApi'
import RequestDetailContent from '../features/request-history/components/RequestDetailContent'
import RequestDetailHeader from '../features/request-history/components/RequestDetailHeader'
import RequestDetailMap from '../features/request-history/components/RequestDetailMap'
import '../features/request-history/styles/requestHistory.css'

export default function ReliefRequestDetailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { requestId } = useParams()
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['relief-request-detail', requestId],
    queryFn: () => fetchRequestHistoryDetail(requestId),
    enabled: Boolean(requestId),
  })

  const detail = data || null
  const canFullEdit = Boolean(detail?.editPermission?.canFullEdit)
  const canSupplementOnly = Boolean(detail?.editPermission?.canSupplementOnly)

  useEffect(() => {
    if (!toast.show) return undefined
    const timer = window.setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 2200)
    return () => window.clearTimeout(timer)
  }, [toast.show])

  const handleEditClick = () => {
    if (!detail) return
    if (canFullEdit) {
      navigate(`/relief-request/create?step=1&requestId=${detail.id}`)
      return
    }
    if (canSupplementOnly) {
      setToast({
        show: true,
        type: 'error',
        message: 'Yêu cầu đang được xác minh, bạn chỉ có thể bổ sung thông tin',
      })
      return
    }
    setToast({
      show: true,
      type: 'error',
      message: 'Yêu cầu đã được xác nhận, vui lòng tạo yêu cầu mới nếu nội dung thay đổi lớn',
    })
  }

  return (
    <div className="rd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="rd-main">
        <div className="rd-shell">
          {toast.show ? (
            <div className={`rd-toast ${toast.type === 'error' ? 'error' : 'success'}`}>
              <i className={`fa-solid ${toast.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} />
              <span>{toast.message}</span>
            </div>
          ) : null}
          <RequestDetailHeader
            onBack={() => navigate(`/relief-request/history${location.search || ''}`)}
            editDisabled={!detail}
            onEdit={handleEditClick}
            onCreate={() => navigate('/relief-request/create?step=1')}
          />

          {isLoading ? (
            <div className="rh-empty">
              <h3>Đang tải dữ liệu</h3>
              <p>Hệ thống đang lấy chi tiết yêu cầu từ cơ sở dữ liệu.</p>
            </div>
          ) : null}

          {isError ? (
            <div className="rh-empty">
              <h3>Không thể tải chi tiết yêu cầu</h3>
              <p>{error?.message || 'Vui lòng thử lại sau.'}</p>
            </div>
          ) : null}

          {!isLoading && !isError && detail ? (
            <>
              <RequestDetailContent
                detail={detail}
                onSupplement={() => navigate(`/relief-request/create?step=1&requestId=${detail.id}`)}
                onOpenCampaign={() => navigate(`/campaigns/${detail.campaignId}`)}
              />
              <RequestDetailMap
                lat={detail.lat}
                lng={detail.lng}
                addressText={detail.addressText}
                affectedPeople={detail.affectedPeople}
                incidentType={detail.incidentType}
              />
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  )
}

