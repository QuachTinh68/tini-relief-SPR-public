import ReliefMapCard from '../map/ReliefMapCard'

export default function ReliefMapSection({ items, loading, error, className = 'ad-col-7' }) {
  return <ReliefMapCard items={items} loading={loading} error={error} className={className} />
}

