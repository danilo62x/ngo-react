import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { useDonateStore } from '@/stores/donate'
import { findCampaign } from '@/data/query'
import { CAUSE_META } from '@/data/types'
import { formatCurrency, formatDate } from '@/lib/format'
import type { DonationType } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import Breadcrumb from '@/components/ui/Breadcrumb'
import GoalProgress from '@/components/ngo/GoalProgress'
import StatusPill from '@/components/ngo/StatusPill'
import DonationForm from '@/components/ngo/DonationForm'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'

export default function CampaignDetailPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const campaigns = useNgoStore((s) => s.campaigns)
  const donations = useNgoStore((s) => s.donations)
  const donors = useNgoStore((s) => s.donors)
  const campaign = slug ? findCampaign(campaigns, slug) : undefined

  const start = useDonateStore((s) => s.start)
  const [amount, setAmount] = useState(100)
  const [recurrence, setRecurrence] = useState<DonationType>('unica')

  usePageTitle(campaign?.title ?? t('nav.campaigns'))

  if (!campaign) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="target"
          title={t('campaign.notFound')}
          description={t('campaign.notFoundDesc')}
          action={
            <Link to="/campanhas" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('nav.campaigns')}
            </Link>
          }
        />
      </div>
    )
  }

  const meta = CAUSE_META[campaign.cause]
  const recentDonors = donations
    .filter((d) => d.campaignId === campaign.id && d.status === 'confirmada')
    .slice(0, 6)

  function goDonate() {
    start({ amount, recurrence, campaignId: campaign!.id })
    navigate(`/doar?c=${campaign!.slug}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.campaigns'), href: '/campanhas', icon: 'target' },
          { label: campaign.title },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Main */}
        <div>
          <div className="relative overflow-hidden rounded-2xl">
            <img src={campaign.image} alt={campaign.title} className="aspect-[16/9] w-full object-cover" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-heading backdrop-blur dark:bg-gray-900/80">
              <span style={{ color: meta.color }}>
                <IconBase name={meta.icon} size={14} strokeWidth={2.2} />
              </span>
              {t(`causes.${campaign.cause}`)}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <h1 className="text-2xl font-bold text-heading sm:text-3xl">{campaign.title}</h1>
            <StatusPill status={campaign.status} kind="campaignStatus" />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <IconBase name="calendar" size={15} />
              {t('campaign.deadline', { date: formatDate(campaign.deadline, lang) })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconBase name="users" size={15} />
              {t('campaign.donorsCount', { count: campaign.donors })}
            </span>
          </div>

          <div className="prose-none mt-6 text-body">
            <h2 className="text-lg font-semibold text-heading">{t('campaign.aboutTitle')}</h2>
            <p className="mt-2 leading-relaxed text-muted">{campaign.description}</p>
            <p className="mt-3 leading-relaxed text-muted">{t('campaign.placeholderText')}</p>
          </div>

          {/* Recent donors */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-heading">{t('campaign.recentDonors')}</h2>
            {recentDonors.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{t('campaign.noDonors')}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentDonors.map((d) => {
                  const donor = donors.find((x) => x.id === d.donorId)
                  return (
                    <li key={d.id} className="surface-card flex items-center gap-3 rounded-xl border p-3">
                      <Avatar src={donor?.avatar} name={d.donorName} size="sm" />
                      <span className="flex-1 text-sm font-medium text-heading">{d.donorName}</span>
                      <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCurrency(d.amount, lang)}</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Donate sidebar */}
        <aside>
          <div className="surface-card sticky top-24 rounded-2xl border p-6 shadow-theme-sm">
            <GoalProgress raised={campaign.raised} goal={campaign.goal} donors={campaign.donors} />

            <div className="mt-6 border-t border-themed pt-6">
              <h2 className="text-base font-semibold text-heading">{t('campaign.supportTitle')}</h2>
              <div className="mt-4">
                <DonationForm
                  amount={amount}
                  recurrence={recurrence}
                  onAmount={setAmount}
                  onRecurrence={setRecurrence}
                  compact
                />
              </div>
              <button
                type="button"
                onClick={goDonate}
                disabled={campaign.status !== 'ativa' || amount <= 0}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IconBase name="heart" size={18} strokeWidth={2.2} />
                {campaign.status === 'ativa' ? t('campaign.donateAmount', { amount: formatCurrency(amount, lang) }) : t('campaign.closed')}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
