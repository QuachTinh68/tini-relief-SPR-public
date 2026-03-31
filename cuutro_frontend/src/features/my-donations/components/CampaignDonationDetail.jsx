import MoneyDonationItem from './MoneyDonationItem'
import ItemDonationItem from './ItemDonationItem'
import AssetDonationItem from './AssetDonationItem'

function EntryView({ entry }) {
  if (entry.type === 'money') return <MoneyDonationItem entry={entry} />
  if (entry.type === 'asset') return <AssetDonationItem entry={entry} />
  return <ItemDonationItem entry={entry} />
}

export default function CampaignDonationDetail({ campaign }) {
  const entries = Array.isArray(campaign?.entries) ? campaign.entries : []
  if (!entries.length) return null

  return (
    <section className="md-detail">
      {entries.map((entry) => (
        <EntryView key={entry.entryId} entry={entry} />
      ))}
    </section>
  )
}

