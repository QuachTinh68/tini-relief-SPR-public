import { memo } from 'react'

function ResourceList({ items, onItemChange, secondaryField, noteRenderer }) {
  return (
    <div className="cd-resource-list">
      {items.map((item, index) => (
        <article className={`cd-resource-card ${item.checked ? 'selected' : ''}`} key={item.label}>
          <div className="cd-resource-top">
            <div>
              <h4>{item.label}</h4>
              <small>Đơn vị: {item.unit}</small>
            </div>
            <label className="cd-pick">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(event) => onItemChange(index, 'checked', event.target.checked)}
              />
              Chọn
            </label>
          </div>

          {item.checked ? (
            <>
              <div className="cd-resource-stats">
                <span className="cd-pill cd-pill--total">{item.total}</span>
                <span className="cd-pill cd-pill--actual">{item.actual}</span>
                <span className="cd-pill cd-pill--registered">{item.registered}</span>
                <span className="cd-pill cd-pill--remaining">{item.remaining}</span>
              </div>

              <div className={`cd-resource-controls ${secondaryField ? '' : 'cd-resource-controls--single'}`}>
                <div className="cd-field">
                  <label>Số lượng</label>
                  <input
                    type="number"
                    min="0"
                    value={item.qty}
                    onChange={(event) => onItemChange(index, 'qty', Number(event.target.value || 0))}
                  />
                </div>

                {secondaryField ? (
                  <div className="cd-field">
                    <label>{secondaryField.label}</label>
                    {secondaryField.type === 'select' ? (
                      <select
                        value={item[secondaryField.key]}
                        onChange={(event) => onItemChange(index, secondaryField.key, event.target.value)}
                      >
                        {secondaryField.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={item[secondaryField.key]}
                        onChange={(event) => onItemChange(index, secondaryField.key, event.target.value)}
                      />
                    )}
                  </div>
                ) : null}
              </div>

              {noteRenderer ? <div className="cd-resource-note">{noteRenderer(item)}</div> : null}
            </>
          ) : null}
        </article>
      ))}
    </div>
  )
}

export default memo(ResourceList)
