import MiniBarItem from './MiniBarItem'

export default function MiniBarList({ items }) {
  return (
    <div className="ad-mini-bar-list">
      {items.map((item) => (
        <MiniBarItem
          key={item.label}
          label={item.label}
          progress={item.progress}
          rightText={item.missing}
        />
      ))}
    </div>
  )
}

