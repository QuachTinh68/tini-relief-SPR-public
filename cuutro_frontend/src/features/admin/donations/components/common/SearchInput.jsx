export default function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="adn-search">
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <i className="fa-solid fa-magnifying-glass" aria-hidden />
    </div>
  )
}
