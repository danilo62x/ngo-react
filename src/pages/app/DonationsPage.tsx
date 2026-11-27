import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { filterDonations } from '@/data/query'
import type { Donation, DonationStatus, DonationType } from '@/data/types'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar from '@/components/ngo/FilterBar'
import StatusPill from '@/components/ngo/StatusPill'
import Badge from '@/components/ui/Badge'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

export default function DonationsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('appNav.donations'))
  const donations = useNgoStore((s) => s.donations)
  const filters = useNgoStore((s) => s.donationFilters)
  const setFilters = useNgoStore((s) => s.setDonationFilters)
  const resetFilters = useNgoStore((s) => s.resetDonationFilters)

  const [selected, setSelected] = useState<Donation | null>(null)

  const filtered = filterDonations(donations, filters)

  const columns = useMemo<ColumnDef<Donation, any>[]>(
    () => [
      {
        header: t('donationsAdmin.columns.donor'),
        accessorKey: 'donorName',
        cell: (info) => (
          <div className="flex items-center gap-3">
            <Avatar name={info.getValue<string>()} size="sm" />
            <span className="font-medium text-heading">{info.getValue<string>()}</span>
          </div>
        ),
      },
      { header: t('donationsAdmin.columns.campaign'), accessorKey: 'campaignTitle', cell: (info) => <span className="text-muted">{info.getValue<string>()}</span> },
      {
        header: t('donationsAdmin.columns.type'),
        accessorKey: 'type',
        cell: (info) => {
          const type = info.getValue<DonationType>()
          return <Badge color={type === 'recorrente' ? 'brand' : 'gray'} icon={type === 'recorrente' ? 'repeat' : 'heart'}>{t(`donationType.${type}`)}</Badge>
        },
      },
      { header: t('donationsAdmin.columns.amount'), accessorKey: 'amount', cell: (info) => <span className="font-semibold text-heading">{formatCurrency(info.getValue<number>(), lang)}</span> },
      { header: t('donationsAdmin.columns.date'), accessorKey: 'date', cell: (info) => <span className="text-muted">{formatDate(info.getValue<string>(), lang)}</span> },
      {
        header: t('donationsAdmin.columns.status'),
        accessorKey: 'status',
        cell: (info) => <StatusPill status={info.getValue<DonationStatus>()} kind="donationStatus" />,
      },
      {
        header: '',
        id: 'actions',
        enableSorting: false,
        cell: (info) => (
          <button
            type="button"
            onClick={() => setSelected(info.row.original)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted hover:text-brand-500"
            aria-label={t('common.view')}
          >
            <IconBase name="eye" size={15} />
          </button>
        ),
      },
    ],
    [t, lang]
  )

  return (
    <>
      <PageHeader title={t('donationsAdmin.title')} subtitle={t('donationsAdmin.subtitle')} />

      <div className="mb-5">
        <FilterBar
          search={{ value: filters.query ?? '', onChange: (v) => setFilters({ query: v }), placeholder: t('donationsAdmin.searchPlaceholder') }}
          selects={[
            {
              value: filters.type ?? '',
              onChange: (v) => setFilters({ type: v as DonationType | '' }),
              placeholder: t('donationsAdmin.allTypes'),
              options: [
                { value: 'unica', label: t('donationType.unica') },
                { value: 'recorrente', label: t('donationType.recorrente') },
              ],
            },
            {
              value: filters.status ?? '',
              onChange: (v) => setFilters({ status: v as DonationStatus | '' }),
              placeholder: t('donationsAdmin.allStatuses'),
              options: [
                { value: 'confirmada', label: t('donationStatus.confirmada') },
                { value: 'pendente', label: t('donationStatus.pendente') },
                { value: 'falha', label: t('donationStatus.falha') },
              ],
            },
            {
              value: filters.period ?? 'all',
              onChange: (v) => setFilters({ period: v as 'all' | '30' | '90' | '365' }),
              placeholder: t('donationsAdmin.allPeriods'),
              options: [
                { value: '30', label: t('donationsAdmin.last30') },
                { value: '90', label: t('donationsAdmin.last90') },
                { value: '365', label: t('donationsAdmin.lastYear') },
              ],
            },
          ]}
          onReset={resetFilters}
        />
      </div>

      <DataTable columns={columns} data={filtered} pageSize={10} searchable={false} />

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={t('donationsAdmin.detailTitle')}>
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Avatar name={selected.donorName} size="lg" />
              <div>
                <p className="font-semibold text-heading">{selected.donorName}</p>
                <StatusPill status={selected.status} kind="donationStatus" />
              </div>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['donationsAdmin.columns.amount', formatCurrency(selected.amount, lang)],
                ['donationsAdmin.columns.campaign', selected.campaignTitle],
                ['donationsAdmin.columns.type', t(`donationType.${selected.type}`)],
                ['donationsAdmin.method', t(`donate.methods.${selected.method}`)],
                ['donationsAdmin.columns.date', formatDate(selected.date, lang)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-themed pb-3">
                  <dt className="text-muted">{t(k)}</dt>
                  <dd className="font-medium text-heading">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Drawer>
    </>
  )
}
