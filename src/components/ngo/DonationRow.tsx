import { useTranslation } from 'react-i18next'
import type { Donation } from '@/data/types'
import { formatCurrency, formatDate } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import StatusPill from './StatusPill'

interface Props {
  donation: Donation
}

/** Compact donation list row (used in dashboard + donor history). */
export default function DonationRow({ donation }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <div className="flex items-center gap-3 py-3">
      <Avatar name={donation.donorName} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{donation.donorName}</p>
        <p className="truncate text-xs text-muted">{donation.campaignTitle}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="flex items-center gap-1 text-sm font-semibold text-heading">
          {donation.type === 'recorrente' && <IconBase name="repeat" size={13} className="text-brand-500" />}
          {formatCurrency(donation.amount, lang)}
        </span>
        <span className="text-[11px] text-muted">{formatDate(donation.date, lang)}</span>
      </div>
      <div className="hidden sm:block">
        <StatusPill status={donation.status} kind="donationStatus" />
      </div>
      <span className="sr-only">{t(`donationStatus.${donation.status}`)}</span>
    </div>
  )
}
