function FilterSelect({ value, options, active, onChange, onClear, ariaLabel }) {
  return (
    <div className={`aum-filter-select ${active ? 'active' : ''}`.trim()}>
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={ariaLabel}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {active ? (
        <button type="button" className="aum-filter-clear" onClick={onClear} aria-label={ariaLabel}>
          x
        </button>
      ) : null}
    </div>
  )
}

export default function AdminUsersFilters({
  filters,
  roleOptions,
  statusOptions,
  verifyOptions,
  onSearch,
  onRole,
  onStatus,
  onVerify,
}) {
  return (
    <div className="aum-filters">
      <div className="aum-search-box">
        <input
          type="search"a
          placeholder="Tìm theo tên, email, SĐT, mã tài khoản..."
          value={filters.search}
          onChange={(event) => onSearch(event.target.value)}
        />
        <i className="fa-solid fa-magnifying-glass aum-search-icon" />
      </div>
      <FilterSelect
        value={filters.role}
        options={roleOptions}
        active={filters.role !== 'ALL'}
        onChange={onRole}
        onClear={() => onRole('ALL')}
        ariaLabel="Lọc theo vai trò"
      />
      <FilterSelect
        value={filters.status}
        options={statusOptions}
        active={filters.status !== 'ALL'}
        onChange={onStatus}
        onClear={() => onStatus('ALL')}
        ariaLabel="Lọc theo trạng thái"
      />
      <FilterSelect
        value={filters.verify}
        options={verifyOptions}
        active={filters.verify !== 'ALL'}
        onChange={onVerify}
        onClear={() => onVerify('ALL')}
        ariaLabel="Lọc theo trạng thái xác minh"
      />
    </div>
  )
}
