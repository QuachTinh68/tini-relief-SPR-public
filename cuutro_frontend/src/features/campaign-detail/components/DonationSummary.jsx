import { memo } from 'react'

function DonationSummary({ title, items }) {
  return (
    <div className="cd-summary">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={`${item.label}-${item.value}`} className={item.total ? 'total' : ''}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default memo(DonationSummary)
