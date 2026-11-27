import { useTranslation } from 'react-i18next'
import { formatCurrency, percent } from '@/lib/format'

interface Props {
  raised: number
  goal: number
  donors?: number
  size?: 'sm' | 'md'
  showLabels?: boolean
}

/** Donation goal progress bar with raised / goal figures. */
export default function GoalProgress({ raised, goal, donors, size = 'md', showLabels = true }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const pct = percent(raised, goal)
  const complete = pct >= 100

  return (
    <div>
      {showLabels && (
        <div className="flex items-end justify-between gap-2">
          <span className={`font-bold text-heading ${size === 'sm' ? 'text-base' : 'text-lg'}`}>
            {formatCurrency(raised, lang)}
          </span>
          <span className="text-xs text-muted">
            {t('campaign.ofGoal', { goal: formatCurrency(goal, lang) })}
          </span>
        </div>
      )}
      <div className={`mt-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`}>
        <div
          className={`h-full rounded-full transition-all ${complete ? 'bg-success-500' : 'bg-brand-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabels && (
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="font-medium text-brand-600 dark:text-brand-400">{t('campaign.percentRaised', { pct })}</span>
          {donors != null && <span className="text-muted">{t('campaign.donorsCount', { count: donors })}</span>}
        </div>
      )}
    </div>
  )
}
