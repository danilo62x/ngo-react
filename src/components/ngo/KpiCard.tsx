import StatsCard from '@/components/ui/StatsCard'

type Accent = 'brand' | 'success' | 'warning' | 'error' | 'info'

interface Props {
  title: string
  value: string | number
  icon: string
  accent?: Accent
  trend?: 'up' | 'down'
  trendValue?: string
}

/** Dashboard KPI tile — thin wrapper over the shared StatsCard. */
export default function KpiCard(props: Props) {
  return <StatsCard {...props} />
}
