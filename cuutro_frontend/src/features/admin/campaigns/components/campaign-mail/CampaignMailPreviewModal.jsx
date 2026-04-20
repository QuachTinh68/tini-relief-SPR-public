export default function CampaignMailPreviewModal({
  open,
  onClose,
  onSendMail,
  onSendTest,
  sending,
  previewRecipientsText,
  subject,
  intro,
  campaignName,
  campaignCode,
  campaignLinkHref,
  campaignLinkLabel,
  areaLabel,
  startLabel,
  endLabel,
  needSummaryItems,
  needsPillsText,
  scopeText,
  leadLine,
  signatureBlock,
}) {
  if (!open) return null

  return (
    <div className="modal-backdrop show" role="presentation">
      <div className="modal modal--preview" role="dialog" aria-modal="true" aria-labelledby="preview-mail-title">
        <div className="preview-modal-head">
          <h2 id="preview-mail-title" style={{ margin: 0 }}>
            Xem trước trước khi gửi
          </h2>
        </div>
        <div className="preview-modal-body">
          <div className="mail-card">
            <div className="mail-toolbar">
              <div>
                <strong>Tới:</strong> <span>{previewRecipientsText || '—'}</span>
              </div>
              <div>
                <strong>Subject:</strong> <span>{subject || '—'}</span>
              </div>
            </div>
            <div className="mail-body">
              <div className="mail-box">
                <div className="mail-header">
                  <h3>Thông báo mở chiến dịch</h3>
                  <p>{intro || '—'}</p>
                </div>
                <div className="campaign-table-wrap">
                  <table>
                    <tbody>
                      <tr>
                        <th>Tên chiến dịch</th>
                        <td>
                          <div className="value-main">{campaignName || '—'}</div>
                        </td>
                      </tr>
                      <tr>
                        <th>Mã chiến dịch</th>
                        <td>
                          <div className="value-main">{campaignCode || '—'}</div>
                        </td>
                      </tr>
                      <tr>
                        <th>Link chiến dịch</th>
                        <td>
                          <a className="campaign-link" href={campaignLinkHref} target="_blank" rel="noreferrer">
                            {campaignLinkLabel || campaignLinkHref || '—'}
                          </a>
                        </td>
                      </tr>
                      <tr>
                        <th>Địa chỉ</th>
                        <td>
                          <div className="value-main">{areaLabel || '—'}</div>
                        </td>
                      </tr>
                      <tr>
                        <th>Thời gian</th>
                        <td>
                          <div className="value-main">
                            <span>{startLabel || '—'}</span> → <span>{endLabel || '—'}</span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <th>Mục tiêu cụ thể</th>
                        <td>
                          <div className="need-summary-list">{needSummaryItems}</div>
                        </td>
                      </tr>
                      <tr>
                        <th>Nhu cầu chính</th>
                        <td>
                          <div className="value-main">{needsPillsText || '—'}</div>
                        </td>
                      </tr>
                      <tr>
                        <th>Đầu mối</th>
                        <td>
                          <div className="value-main">{leadLine || '—'}</div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="signature-summary">
                  <strong>Chữ ký xác nhận trên biểu mẫu</strong>
                  {signatureBlock}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="preview-modal-foot">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Đóng
          </button>
          <div className="footer-actions">
            <button type="button" className="btn btn-amber" onClick={onSendTest} disabled={sending}>
              Gửi thử cho tôi
            </button>
            <button type="button" className="btn btn-primary" onClick={onSendMail} disabled={sending}>
              Gửi mail thông báo
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
