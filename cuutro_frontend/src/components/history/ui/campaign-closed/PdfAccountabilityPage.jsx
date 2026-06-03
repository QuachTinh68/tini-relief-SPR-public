function moneyVnd(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(x)
}

function buildPrimaryOutcome(ops, stats) {
  const fragments = []
  const verifiedCash = Number(stats?.verifiedCash || 0)
  const donorCount = Number(stats?.donorCount || 0)
  const contributionCount = Number(stats?.contributionCount || 0)
  const activitiesCompleted = Number(ops?.activitiesCompleted || 0)
  const fieldReportsApproved = Number(ops?.fieldReportsApproved || 0)

  if (verifiedCash > 0) {
    fragments.push(`đã xác nhận ${moneyVnd(verifiedCash)}`)
  }
  if (donorCount > 0 || contributionCount > 0) {
    const donorBits = []
    if (donorCount > 0) donorBits.push(`${donorCount} người ủng hộ`)
    if (contributionCount > 0) donorBits.push(`${contributionCount} lượt đóng góp`)
    fragments.push(`ghi nhận ${donorBits.join(', ')}`)
  }
  if (activitiesCompleted > 0) {
    fragments.push(`hoàn thành ${activitiesCompleted} hoạt động hỗ trợ`)
  }
  if (fieldReportsApproved > 0) {
    fragments.push(`duyệt ${fieldReportsApproved} báo cáo hiện trường`)
  }

  if (!fragments.length) return 'Chưa có đủ dữ liệu tổng hợp từ hệ thống.'
  return fragments[0].charAt(0).toUpperCase() + fragments[0].slice(1) + (fragments.length > 1 ? `, ${fragments.slice(1).join(', ')}.` : '.')
}

export default function PdfAccountabilityPage({ header, ops, stats, config }) {
  const targetAmount = Number(header?.targetAmount || 0)
  const objectiveText = targetAmount > 0 ? moneyVnd(targetAmount) : '—'
  const purposeText = String(header?.description || '').trim()
  const primaryOutcome = buildPrimaryOutcome(ops, stats)

  return (
    <article className="pdf-page accountability-page print-accountability">
      <div className="form-title">Biểu mẫu giải trình chiến dịch</div>

      <section className="form-section">
        <h3>1. Tóm tắt đề xuất / cấu hình chiến dịch</h3>
        <div className="form-rows">
          <div className="form-row"><div className="form-key">Tên chiến dịch</div><div>{header?.name || '—'}</div></div>
          <div className="form-row"><div className="form-key">Mã chiến dịch</div><div>{header?.code || '—'}</div></div>
          <div className="form-row"><div className="form-key">Địa bàn</div><div>{[header?.areaLabel, header?.districtLabel].filter(Boolean).join(' • ') || '—'}</div></div>
          <div className="form-row"><div className="form-key">Mục tiêu</div><div>{objectiveText}</div></div>
          <div className="form-row"><div className="form-key">Mục đích</div><div>{purposeText || 'Hỗ trợ người dân bị ảnh hưởng thiên tai bằng tiền, hiện vật, dịch vụ và tài sản mượn, theo dõi tiến độ và minh bạch cuối chiến dịch.'}</div></div>
        </div>
      </section>

      <section className="form-section">
        <h3>2. Tóm tắt triển khai thực tế</h3>
        <div className="form-rows">
          <div className="form-row"><div className="form-key">Hoạt động đã hoàn thành</div><div>{ops?.activitiesCompleted || 0} hoạt động cấp phát / hỗ trợ trực tiếp</div></div>
          <div className="form-row"><div className="form-key">Báo cáo hiện trường đã duyệt</div><div>{ops?.fieldReportsApproved || 0} báo cáo</div></div>
          <div className="form-row"><div className="form-key">Điểm tập kết / cứu trợ</div><div>{ops?.stagingPoints || 0} / {ops?.reliefPoints || 0}</div></div>
          <div className="form-row"><div className="form-key">Kết quả chính</div><div>{primaryOutcome}</div></div>
        </div>
      </section>

      <section className="form-section">
        <h3>3. Trách nhiệm tài chính</h3>
        <div className="form-rows">
          <div className="form-row"><div className="form-key">Tổng đã xác nhận</div><div>{moneyVnd(stats?.verifiedCash)}</div></div>
          <div className="form-row"><div className="form-key">Tài liệu đính kèm</div><div>Ảnh, video, biên nhận tiếp nhận, biên bản bàn giao, audit log, phụ lục sao kê và chứng từ liên quan.</div></div>
        </div>
      </section>

      <section className="form-section cert-box">
        <h3>4. Xác nhận</h3>
        <div className="form-rows">
          <div className="form-row"><div className="form-key">Người xác nhận</div><div>{config.signerName}</div></div>
          <div className="form-row"><div className="form-key">Chức vụ</div><div>{config.signerRole}</div></div>
          <div className="form-row"><div className="form-key">Ngày xác nhận</div><div>{config.reportDate}</div></div>
          <div className="form-row"><div className="form-key">Chữ ký</div><div style={{ fontFamily: 'Pacifico,cursive', fontSize: 36, color: '#7b7fb6' }}>{config.signerName}</div></div>
        </div>
      </section>
    </article>
  )
}

