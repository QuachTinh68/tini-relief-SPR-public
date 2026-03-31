export default function FilterTabs({ options, active, onChange }) {
  return (
    <div className="ad-filter-tabs">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={active === opt.value ? 'active' : ''}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

