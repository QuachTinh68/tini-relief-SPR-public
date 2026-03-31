import { memo } from 'react'

const ICONS = {
  target: (
    <path
      d="M12 4.75a7.25 7.25 0 1 0 7.25 7.25M12 8.5a3.5 3.5 0 1 0 3.5 3.5M12 2.75v3.5M21.25 12h-3.5M18.19 5.81l-2.47 2.47"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  raised: (
    <path
      d="M5.75 8.5h12.5M7.25 5.75h9.5a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-9.5a2.5 2.5 0 0 1-2.5-2.5v-7a2.5 2.5 0 0 1 2.5-2.5Zm4.75 4v4.5m-2.25-2.25h4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  supporters: (
    <path
      d="M8.25 10.25a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Zm7.5 1.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM4.75 18c0-2.35 2.35-4.25 5.25-4.25s5.25 1.9 5.25 4.25M15.25 17.5c.23-1.52 1.77-2.75 3.75-2.75"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  time: (
    <path
      d="M12 5.25v6l3.75 2.25M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3.5-18h7"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
}

function MetricIcon({ type }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[type] ?? ICONS.target}</svg>
}

export default memo(MetricIcon)
