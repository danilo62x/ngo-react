import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { filterCampaigns } from '@/data/query'
import { CAUSES, CAUSE_META, type Cause } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import CampaignCard from '@/components/ngo/CampaignCard'
import EmptyState from '@/components/ui/EmptyState'

export default function CampaignsPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.campaigns'))
  const campaigns = useNgoStore((s) => s.campaigns)
  const [cause, setCause] = useState<Cause | ''>('')
  const [query, setQuery] = useState('')

  const visible = filterCampaigns(campaigns, { cause, query, status: '' }).filter((c) => c.status !== 'rascunho')

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('campaigns.title')}</h1>
        <p className="mt-3 text-muted">{t('campaigns.subtitle')}</p>
      </div>

      {/* Search */}
      <div className="mx-auto mt-8 max-w-md">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={18} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('campaigns.searchPlaceholder')}
            className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pl-11 pr-3 text-sm text-body"
          />
        </div>
      </div>

      {/* Cause filters */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setCause('')}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
            cause === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
          }`}
        >
          {t('campaigns.allCauses')}
        </button>
        {CAUSES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCause(cause === c ? '' : c)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
              cause === c ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
            }`}
          >
            <IconBase name={CAUSE_META[c].icon} size={15} />
            {t(`causes.${c}`)}
          </button>
        ))}
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon="target" title={t('campaigns.emptyTitle')} description={t('campaigns.emptyDesc')} />
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
      )}
    </div>
  )
}
