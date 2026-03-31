import ReliefMapCard from '../map/ReliefMapCard'

export default function ReliefMapSection({ items, loading, error }) {
  return <ReliefMapCard items={items} loading={loading} error={error} />
}

