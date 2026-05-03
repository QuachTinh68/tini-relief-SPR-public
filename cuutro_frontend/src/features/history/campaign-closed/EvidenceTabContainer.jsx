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
import {
  deleteVolunteerCampaignCloseoutEvidence,
  fetchVolunteerCampaignCloseoutEvidence,
  patchVolunteerCampaignCloseoutEvidence,
  uploadVolunteerCampaignCloseoutEvidence,
} from './api/volunteerCloseoutApi'

function mediaTypeFromMime(mime) {
  const s = String(mime || '').toLowerCase()
  if (s.startsWith('video/')) return 'video'
  return 'image'
}

export default function EvidenceTabContainer({ campaignId, variant = 'admin' }) {
  const qc = useQueryClient()
  const fileRef = useRef(null)
  const isVolunteer = variant === 'volunteer'
  const evidenceKey = isVolunteer
    ? queryKeys.volunteer.campaignCloseoutEvidence(campaignId)
    : queryKeys.admin.campaignCloseoutEvidence(campaignId)

  const [filters, setFilters] = useState({ q: '', type: 'ALL' })

  const q = useQuery({
    queryKey: evidenceKey,
    queryFn: () =>
      isVolunteer ? fetchVolunteerCampaignCloseoutEvidence(campaignId) : fetchAdminCampaignCloseoutEvidence(campaignId),
    enabled: Boolean(campaignId),
  })

  const uploadMut = useMutation({
    mutationFn: (files) =>
      isVolunteer ? uploadVolunteerCampaignCloseoutEvidence(campaignId, files) : uploadAdminCampaignCloseoutEvidence(campaignId, files),
    onSuccess: () => qc.invalidateQueries({ queryKey: evidenceKey }),
  })

  const patchMut = useMutation({
    mutationFn: ({ evidenceId, body }) =>
      isVolunteer
        ? patchVolunteerCampaignCloseoutEvidence(campaignId, evidenceId, body)
        : patchAdminCampaignCloseoutEvidence(campaignId, evidenceId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: evidenceKey }),
  })

  const delMut = useMutation({
    mutationFn: (evidenceId) =>
      isVolunteer ? deleteVolunteerCampaignCloseoutEvidence(campaignId, evidenceId) : deleteAdminCampaignCloseoutEvidence(campaignId, evidenceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: evidenceKey }),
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

  const onFiles = (files) => {
    const arr = Array.from(files || [])
    if (!arr.length) return
    uploadMut.mutate(arr)
  }

  const handleClearAll = async () => {
    if (!all.length) return
    if (!window.confirm('Xóa toàn bộ bằng chứng của chiến dịch này?')) return
    const del = isVolunteer ? deleteVolunteerCampaignCloseoutEvidence : deleteAdminCampaignCloseoutEvidence
    await Promise.all(all.map((x) => del(campaignId, x.id)))
    qc.invalidateQueries({ queryKey: evidenceKey })
  }

  return (
    <>
      <div className="section-head">
        <div><h2>Ảnh / video bằng chứng</h2></div>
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

      <div className="toolbar-inline hidden-print evidence-actions-row">
        <button className="btn btn-red btn-sm" type="button" onClick={handleClearAll} disabled={delMut.isPending}>
          Xóa toàn bộ
        </button>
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

