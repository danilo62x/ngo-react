import { useTranslation } from 'react-i18next'
import type { Donor } from '@/data/types'
import { formatCurrency, formatDate } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'

interface Props {
  donor: Donor
  onClick?: () => void
}

export default function DonorCard({ donor, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <button
      type="button"
      onClick={onClick}
      className="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left shadow-theme-sm transition hover:shadow-theme-md"
    >
      <Avatar src={donor.avatar} name={donor.name} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-heading">{donor.name}</p>
          {donor.recurring && <Badge color="brand" icon="repeat">{t('donors.recurring')}</Badge>}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted">{donor.email}</p>
        <p className="mt-1 text-xs text-muted">{t('donors.since', { date: formatDate(donor.since, lang) })}</p>
      </div>
      <div className="text-right">
        <p className="text-base font-bold text-brand-600 dark:text-brand-400">{formatCurrency(donor.totalDonated, lang)}</p>
        <p className="text-xs text-muted">{t('donors.donationsCount', { count: donor.donationCount })}</p>
      </div>
    </button>
  )
}
