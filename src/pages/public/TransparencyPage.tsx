import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { byCause } from '@/data/query'
import { PERIOD_SERIES } from '@/data/mock'
import { CAUSE_META } from '@/data/types'
import { formatCompact, formatCurrency } from '@/lib/format'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'

// Mock allocation of every R$100 raised.
const USE_OF_FUNDS = [
  { key: 'programs', value: 78, color: '#465fff' },
  { key: 'operations', value: 14, color: '#0ba5ec' },
  { key: 'fundraising', value: 8, color: '#f79009' },
]

const REPORTS = [
  { key: 'annual2025', size: '2.4 MB' },
  { key: 'financial2025', size: '1.1 MB' },
  { key: 'impact2025', size: '3.8 MB' },
  { key: 'bylaws', size: '320 KB' },
]

export default function TransparencyPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('nav.transparency'))
  const campaigns = useNgoStore((s) => s.campaigns)

  const causeData = byCause(campaigns)
  const totalRaised = causeData.reduce((s, c) => s + c.amount, 0)

  const causeOptions: ApexOptions = {
    labels: causeData.map((c) => t(`causes.${c.cause}`)),
    colors: causeData.map((c) => CAUSE_META[c.cause].color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
    tooltip: { y: { formatter: (v) => formatCurrency(v, lang) } },
  }

  const useOptions: ApexOptions = {
    labels: USE_OF_FUNDS.map((u) => t(`transparency.use.${u.key}`)),
    colors: USE_OF_FUNDS.map((u) => u.color),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true, formatter: (v) => `${Math.round(Number(v))}%` },
  }

  const periodOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: PERIOD_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 dark:bg-success-500/15">
          <IconBase name="shield-check" size={14} />
          {t('transparency.badge')}
        </span>
        <h1 className="mt-4 text-3xl font-bold text-heading sm:text-4xl">{t('transparency.title')}</h1>
        <p className="mt-3 text-muted">{t('transparency.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl border p-6">
          <h2 className="text-base font-semibold text-heading">{t('transparency.useTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('transparency.useSubtitle')}</p>
          <ApexChart type="donut" height={300} series={USE_OF_FUNDS.map((u) => u.value)} options={useOptions} />
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h2 className="text-base font-semibold text-heading">{t('transparency.byCauseTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('transparency.byCauseSubtitle', { total: formatCurrency(totalRaised, lang) })}</p>
          <ApexChart type="donut" height={300} series={causeData.map((c) => c.amount)} options={causeOptions} />
        </div>
      </div>

      <div className="surface-card mt-6 rounded-2xl border p-6">
        <h2 className="text-base font-semibold text-heading">{t('transparency.evolutionTitle')}</h2>
        <ApexChart type="area" height={300} series={[{ name: t('transparency.raised'), data: PERIOD_SERIES.raised }]} options={periodOptions} />
      </div>

      {/* Reports */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-heading">{t('transparency.reportsTitle')}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {REPORTS.map((r) => (
            <a
              key={r.key}
              href="#"
              className="surface-card flex items-center gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-error-50 text-error-500 dark:bg-error-500/15">
                <IconBase name="file-text" size={20} />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-heading">{t(`transparency.reports.${r.key}`)}</p>
                <p className="text-xs text-muted">PDF · {r.size}</p>
              </div>
              <IconBase name="download" size={18} className="text-muted" />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
