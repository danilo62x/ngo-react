import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Campaign } from '@/data/types'
import { CAUSE_META } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import GoalProgress from './GoalProgress'
import StatusPill from './StatusPill'

interface Props {
  campaign: Campaign
}

export default function CampaignCard({ campaign }: Props) {
  const { t } = useTranslation()
  const meta = CAUSE_META[campaign.cause]

  return (
    <article className="surface-card group flex flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md">
      <Link to={`/campanhas/${campaign.slug}`} className="relative block aspect-[16/10] overflow-hidden">
        <img
          src={campaign.image}
          alt={campaign.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-heading backdrop-blur dark:bg-gray-900/80">
          <span style={{ color: meta.color }}>
            <IconBase name={meta.icon} size={13} strokeWidth={2.2} />
          </span>
          {t(`causes.${campaign.cause}`)}
        </span>
        <span className="absolute right-3 top-3">
          <StatusPill status={campaign.status} kind="campaignStatus" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/campanhas/${campaign.slug}`}>
          <h3 className="text-lg font-semibold text-heading transition group-hover:text-brand-600">
            {campaign.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">{campaign.description}</p>

        <div className="mt-4">
          <GoalProgress raised={campaign.raised} goal={campaign.goal} donors={campaign.donors} size="sm" />
        </div>

        <Link
          to={`/doar?c=${campaign.slug}`}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="heart" size={16} strokeWidth={2.2} />
          {t('common.donateNow')}
        </Link>
      </div>
    </article>
  )
}
