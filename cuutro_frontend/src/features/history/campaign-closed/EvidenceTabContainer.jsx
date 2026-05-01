import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import EvidenceFilters from '../../../components/history/ui/campaign-closed/EvidenceFilters'
import EvidenceGrid from '../../../components/history/ui/campaign-closed/EvidenceGrid'
import { queryKeys } from '../../common/queryKeys'
import {
  deleteAdminCampaignCloseoutEvidence,
  fetchAdminCampaignCloseoutEvidence,
  patchAdminCampaignCloseoutEvidence,
  uploadAdminCampaignCloseoutEvidence,
} from './api/evidenceApi'

function mediaTypeFromMime(mime) {
  const s = String(mime || '').toLowerCase()
  if (s.startsWith('video/')) return 'video'
  return 'image'
}

export default function EvidenceTabContainer({ campaignId }) {
  const qc = useQueryClient()
  const fileRef = useRef(null)

  const [filters, setFilters] = useState({ q: '', type: 'ALL' })

  const q = useQuery({
    queryKey: queryKeys.admin.campaignCloseoutEvidence(campaignId),
    queryFn: () => fetchAdminCampaignCloseoutEvidence(campaignId),
    enabled: Boolean(campaignId),
  })

  const uploadMut = useMutation({
    mutationFn: (files) => uploadAdminCampaignCloseoutEvidence(campaignId, files),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.campaignCloseoutEvidence(campaignId) }),
  })

  const patchMut = useMutation({
    mutationFn: ({ evidenceId, body }) => patchAdminCampaignCloseoutEvidence(campaignId, evidenceId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.campaignCloseoutEvidence(campaignId) }),
  })

  const delMut = useMutation({
    mutationFn: (evidenceId) => deleteAdminCampaignCloseoutEvidence(campaignId, evidenceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.campaignCloseoutEvidence(campaignId) }),
  })

  const all = q.data?.items || []
  const filtered = useMemo(() => {
    const qq = String(filters.q || '').trim().toLowerCase()
    return all.filter((ev) => {
      const textOk = !qq || [ev.originalName, ev.note, ev.category].join(' ').toLowerCase().includes(qq)
      const typeOk = filters.type === 'ALL' || mediaTypeFromMime(ev.mimeType) === filters.type
      return textOk && typeOk
    })
  }, [all, filters])

  const counts = useMemo(() => {
    const images = all.filter((i) => mediaTypeFromMime(i.mimeType) === 'image').length
    const videos = all.filter((i) => mediaTypeFromMime(i.mimeType) === 'video').length
    const reportCount = all.filter((i) => i.inReportPdf).length
    return { total: all.length, images, videos, reportCount }
  }, [all])

  const onFiles = (files) => {
    const arr = Array.from(files || [])
    if (!arr.length) return
    uploadMut.mutate(arr)
  }

  const handleClearAll = async () => {
    if (!all.length) return
    if (!window.confirm('Xóa toàn bộ bằng chứng của chiến dịch này?')) return
    await Promise.all(all.map((x) => deleteAdminCampaignCloseoutEvidence(campaignId, x.id)))
    qc.invalidateQueries({ queryKey: queryKeys.admin.campaignCloseoutEvidence(campaignId) })
  }

  return (
    <>
      <div className="section-head">
        <div><h2>Ảnh / video bằng chứng</h2></div>
        <div className="toolbar-inline hidden-print">
          <button className="btn btn-red btn-sm" type="button" onClick={handleClearAll} disabled={delMut.isPending}>
            Xóa toàn bộ
          </button>
        </div>
      </div>

      <div className="upload-actions">
        <div className="asset-box"><span>Tổng tệp</span><strong>{counts.total}</strong></div>
        <div className="asset-box"><span>Ảnh</span><strong>{counts.images}</strong></div>
        <div className="asset-box"><span>Video</span><strong>{counts.videos}</strong></div>
        <div className="asset-box"><span>Dùng trong báo cáo</span><strong>{counts.reportCount}</strong></div>
      </div>

      <div
        className="dropzone hidden-print"
        onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag') }}
        onDragLeave={(e) => e.currentTarget.classList.remove('drag')}
        onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove('drag'); onFiles(e.dataTransfer.files) }}
        onClick={() => fileRef.current?.click()}
      >
        <h3>Kéo thả ảnh hoặc video vào đây</h3>
        <p>Hỗ trợ nhiều tệp cùng lúc. Sau khi tải lên, bạn có thể chọn nhóm bằng chứng, đánh dấu công khai hay dùng cho báo cáo PDF.</p>
        <div style={{ marginTop: 12 }}><button className="btn btn-primary" type="button">Chọn tệp</button></div>
        <input
          ref={fileRef}
          className="hidden-file"
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={(e) => onFiles(e.target.files)}
        />
      </div>

      <EvidenceFilters
        q={filters.q}
        type={filters.type}
        onChange={(patch) => setFilters((s) => ({ ...s, ...patch }))}
      />

      {q.isPending ? <p>Đang tải bằng chứng…</p> : null}
      {q.isError ? <p>Không tải được bằng chứng.</p> : null}

      <EvidenceGrid
        items={filtered}
        onTogglePublic={(ev) => patchMut.mutate({ evidenceId: ev.id, body: { isPublic: !ev.isPublic } })}
        onTogglePdf={(ev) => patchMut.mutate({ evidenceId: ev.id, body: { inReportPdf: !ev.inReportPdf } })}
        onSetFeatured={(ev) => patchMut.mutate({ evidenceId: ev.id, body: { featured: true } })}
        onEdit={(ev) => {
          const note = window.prompt('Ghi chú mới cho bằng chứng:', ev.note || '')
          if (note == null) return
          const category = window.prompt('Nhập nhóm bằng chứng:', ev.category || '')
          if (category == null) return
          patchMut.mutate({ evidenceId: ev.id, body: { note, category } })
        }}
        onDelete={(ev) => {
          if (!window.confirm('Xóa bằng chứng này?')) return
          delMut.mutate(ev.id)
        }}
      />

      <div className="note" style={{ marginTop: 14 }}>
        Gợi ý nghiệp vụ: ảnh/video nên chia ít nhất thành 4 nhóm: hiện trường trước hỗ trợ, tiếp nhận hàng, bàn giao/cấp phát và kết quả sau hỗ trợ.
      </div>
    </>
  )
}

