const TABS = [
  { key: 'campaign', label: 'Theo chiến dịch' },
  { key: 'records', label: 'Theo từng lần ủng hộ' },
  { key: 'money', label: 'Ủng hộ tiền' },
  { key: 'item', label: 'Ủng hộ hiện vật' },
  { key: 'asset', label: 'Phương tiện / tài sản' },
  { key: 'processing', label: 'Đang xử lý' },
  { key: 'completed', label: 'Đã hoàn tất' },
]

export default function DonationTabs({ value, onChange }) {
  return (
    <div className="md-tabs">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`md-tab ${value === tab.key ? 'active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

