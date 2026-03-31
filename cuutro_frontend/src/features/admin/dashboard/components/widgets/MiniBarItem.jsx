export default function MiniBarItem({ label, progress, rightText }) {
  return (
    <div className="ad-mini-bar-item">
      <span>{label}</span>
      <div className="ad-mini-bar-track">
        <div className="ad-mini-bar-fill" style={{ width: `${progress}%` }} />
      </div>
      <strong>{rightText}</strong>
    </div>
  )
}

