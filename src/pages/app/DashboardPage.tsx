import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useNgoStore } from '@/stores/ngo'
import { PERIOD_SERIES } from '@/data/mock'
import { computeMetrics, byCause, activeCampaigns, recentDonations } from '@/data/query'
import { CAUSE_META } from '@/data/types'
import { formatCurrency, formatCompact } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/ngo/KpiCard'
import ApexChart from '@/components/ui/ApexChart'
import GoalProgress from '@/components/ngo/GoalProgress'
import DonationRow from '@/components/ngo/DonationRow'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const campaigns = useNgoStore((s) => s.campaigns)
  const donations = useNgoStore((s) => s.donations)
  const donors = useNgoStore((s) => s.donors)

  const m = computeMetrics(campaigns, donations, donors)
  const causeData = byCause(campaigns)
  const active = activeCampaigns(campaigns).slice(0, 4)
  const recent = recentDonations(donations, 6)

  const periodOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: PERIOD_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
  }

  const causeOptions: ApexOptions = {
    labels: causeData.map((c) => t(`causes.${c.cause}`)),
    colors: causeData.map((c) => CAUSE_META[c.cause].color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('dashboard.kpis.monthRaised')} value={formatCurrency(m.monthRaised, lang)} icon="hand-heart" accent="brand" trend="up" trendValue="9%" />
        <KpiCard title={t('dashboard.kpis.activeDonors')} value={m.activeDonors} icon="users" accent="info" trend="up" trendValue="4%" />
        <KpiCard title={t('dashboard.kpis.recurring')} value={m.recurringDonations} icon="repeat" accent="success" trend="up" trendValue="6%" />
        <KpiCard title={t('dashboard.kpis.goal')} value={`${m.goalProgress}%`} icon="target" accent="warning" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.raisedTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="area" height={300} series={[{ name: t('dashboard.raised'), data: PERIOD_SERIES.raised }]} options={periodOptions} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.byCauseTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={causeData.map((c) => c.amount)} options={causeOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.activeCampaigns')}</h3>
            <Link to="/app/campanhas" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 space-y-5">
            {active.map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-heading">{c.title}</span>
                  <span className="shrink-0 text-xs text-muted">{t(`causes.${c.cause}`)}</span>
                </div>
                <GoalProgress raised={c.raised} goal={c.goal} size="sm" showLabels={false} />
                <div className="mt-1 flex items-center justify-between text-xs text-muted">
                  <span>{formatCurrency(c.raised, lang)} / {formatCurrency(c.goal, lang)}</span>
                  <span>{t('campaign.donorsCount', { count: c.donors })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentDonations')}</h3>
            <Link to="/app/doacoes" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-2 divide-y divide-themed">
            {recent.map((d) => (
              <DonationRow key={d.id} donation={d} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
