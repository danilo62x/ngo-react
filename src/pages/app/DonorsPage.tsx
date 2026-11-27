import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { donationsByDonor, searchDonors } from '@/data/query'
import type { Donor } from '@/data/types'
import { formatCurrency, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Badge from '@/components/ui/Badge'
import Drawer from '@/components/ui/Drawer'
import Avatar from '@/components/ui/Avatar'
import DonationRow from '@/components/ngo/DonationRow'
import FilterBar from '@/components/ngo/FilterBar'
import IconBase from '@/components/ui/IconBase'

export default function DonorsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('appNav.donors'))
  const donors = useNgoStore((s) => s.donors)
  const donations = useNgoStore((s) => s.donations)

  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Donor | null>(null)

  const filtered = searchDonors(donors, query)
  const history = selected ? donationsByDonor(donations, selected.id) : []

  const columns = useMemo<ColumnDef<Donor, any>[]>(
    () => [
      {
        header: t('donorsAdmin.columns.name'),
        accessorKey: 'name',
        cell: (info) => {
          const d = info.row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar src={d.avatar} name={d.name} size="sm" />
              <div>
                <p className="font-medium text-heading">{d.name}</p>
                <p className="text-xs text-muted">{d.email}</p>
              </div>
            </div>
          )
        },
      },
      { header: t('donorsAdmin.columns.total'), accessorKey: 'totalDonated', cell: (info) => <span className="font-semibold text-heading">{formatCurrency(info.getValue<number>(), lang)}</span> },
      { header: t('donorsAdmin.columns.donations'), accessorKey: 'donationCount', cell: (info) => <span className="text-body">{info.getValue<number>()}</span> },
      {
        header: t('donorsAdmin.columns.recurring'),
        accessorKey: 'recurring',
        cell: (info) =>
          info.getValue<boolean>() ? (
            <Badge color="brand" icon="repeat">{t('donors.recurring')}</Badge>
          ) : (
            <Badge color="gray">{t('donorsAdmin.oneTime')}</Badge>
          ),
      },
      { header: t('donorsAdmin.columns.since'), accessorKey: 'since', cell: (info) => <span className="text-muted">{formatDate(info.getValue<string>(), lang)}</span> },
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
      <PageHeader title={t('donorsAdmin.title')} subtitle={t('donorsAdmin.subtitle')} />

      <div className="mb-5">
        <FilterBar search={{ value: query, onChange: setQuery, placeholder: t('donorsAdmin.searchPlaceholder') }} />
      </div>

      <DataTable columns={columns} data={filtered} pageSize={10} searchable={false} />

      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={t('donorsAdmin.detailTitle')}>
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar src={selected.avatar} name={selected.name} size="xl" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-heading">{selected.name}</p>
                <p className="truncate text-sm text-muted">{selected.email}</p>
                <p className="text-sm text-muted">{selected.phone}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-themed p-4">
                <p className="text-xs text-muted">{t('donorsAdmin.columns.total')}</p>
                <p className="mt-1 text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(selected.totalDonated, lang)}</p>
              </div>
              <div className="rounded-xl border border-themed p-4">
                <p className="text-xs text-muted">{t('donorsAdmin.columns.donations')}</p>
                <p className="mt-1 text-lg font-bold text-heading">{selected.donationCount}</p>
              </div>
            </div>

            {selected.recurring && <Badge color="brand" icon="repeat">{t('donors.recurringDonor')}</Badge>}

            <div>
              <h3 className="text-sm font-semibold text-heading">{t('donorsAdmin.history')}</h3>
              <div className="mt-2 divide-y divide-themed">
                {history.length === 0 ? (
                  <p className="py-4 text-sm text-muted">{t('donorsAdmin.noHistory')}</p>
                ) : (
                  history.map((d) => <DonationRow key={d.id} donation={d} />)
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}
