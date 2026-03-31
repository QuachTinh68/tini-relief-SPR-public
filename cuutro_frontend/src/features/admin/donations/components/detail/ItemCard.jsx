import { useMemo, useState } from 'react'

export default function ItemCard({ item, onSaveQty, onApprove, onReject }) {
  const [qty, setQty] = useState(String(Math.round(Number(item.pledgedQty || 0))))
  const numericQty = useMemo(() => {
    const n = Number(qty)
    return Number.isFinite(n) ? Math.max(0, n) : 0
  }, [qty])
  const progress = item.pledgedQty > 0 ? Math.min(100, Math.round((Number(item.receivedQty || 0) / Number(item.pledgedQty)) * 100)) : 0
  return (
    <div className="add-item">
      <div className="add-item-top">
        <div>
          <h4>{item.itemName}</h4>
          <p>{item.kindCode}</p>
        </div>
      </div>
      <div className="add-metrics">
        <div className="add-metric add-metric--editable">
          <label>Đăng ký</label>
          <div>
            <input type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)} />
            <span>{item.unit}</span>
          </div>
          <button type="button" className="add-link" onClick={() => onSaveQty(item.itemId, numericQty)}>Lưu số lượng</button>
        </div>
        <div className="add-metric">
          <label>Đã tiếp nhận</label>
          <strong>{Math.round(Number(item.receivedQty || 0))} {item.unit}</strong>
        </div>
        <div className="add-metric">
          <label>Còn thiếu</label>
          <strong className="warn">{Math.round(Number(item.missingQty || 0))} {item.unit}</strong>
        </div>
      </div>
      <div className="add-progress">
        <div><span>Tiến độ hạng mục</span><strong>{progress}%</strong></div>
        <div className="bar"><span style={{ width: `${progress}%` }} /></div>
      </div>
      <div className="add-actions">
        <button type="button" className="no" onClick={onReject}>✖ Từ chối</button>
        <button type="button" className="ok" onClick={onApprove}>✔ Duyệt</button>
      </div>
    </div>
  )
}
