import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { useUiStore } from '@/stores/ui'
import { goalProgress } from '@/data/query'
import { CAUSES, type Campaign, type Cause, type CampaignStatus } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import ProgressBar from '@/components/ngo/ProgressBar'
import StatusPill from '@/components/ngo/StatusPill'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

interface FormValues {
  title: string
  cause: Cause
  goal: number
  deadline: string
  status: CampaignStatus
  description: string
}

export default function CampaignsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('appNav.campaigns'))
  const campaigns = useNgoStore((s) => s.campaigns)
  const createCampaign = useNgoStore((s) => s.createCampaign)
  const updateCampaign = useNgoStore((s) => s.updateCampaign)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Campaign | null>(null)

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(c: Campaign) {
    setEditing(c)
    setModalOpen(true)
  }

  const columns = useMemo<ColumnDef<Campaign, any>[]>(
    () => [
      {
        header: t('campaignsAdmin.columns.title'),
        accessorKey: 'title',
        cell: (info) => {
          const c = info.row.original
          return (
            <div className="flex items-center gap-3">
              <img src={c.image} alt="" className="h-10 w-14 rounded-md object-cover" />
              <div>
                <p className="font-medium text-heading">{c.title}</p>
                <p className="text-xs text-muted">{t(`causes.${c.cause}`)}</p>
              </div>
            </div>
          )
        },
      },
      {
        header: t('campaignsAdmin.columns.progress'),
        accessorFn: (c) => c.raised,
        id: 'progress',
        cell: (info) => {
          const c = info.row.original
          const pct = goalProgress(c)
          return (
            <div className="w-40">
              <ProgressBar value={pct} height="sm" color={c.status === 'concluida' ? 'success' : 'brand'} />
              <p className="mt-1 text-xs text-muted">
                {formatCurrency(c.raised, lang)} / {formatCurrency(c.goal, lang)} ({pct}%)
              </p>
            </div>
          )
        },
      },
      { header: t('campaignsAdmin.columns.donors'), accessorKey: 'donors', cell: (info) => <span className="text-body">{info.getValue<number>()}</span> },
      {
        header: t('campaignsAdmin.columns.status'),
        accessorKey: 'status',
        cell: (info) => <StatusPill status={info.getValue<CampaignStatus>()} kind="campaignStatus" />,
      },
      {
        header: '',
        id: 'actions',
        enableSorting: false,
        cell: (info) => (
          <button
            type="button"
            onClick={() => openEdit(info.row.original)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted hover:text-brand-500"
            aria-label={t('common.edit')}
          >
            <IconBase name="edit" size={15} />
          </button>
        ),
      },
    ],
    [t, lang]
  )

  const initialValues: FormValues = editing
    ? {
        title: editing.title,
        cause: editing.cause,
        goal: editing.goal,
        deadline: editing.deadline,
        status: editing.status,
        description: editing.description,
      }
    : { title: '', cause: 'educacao', goal: 50000, deadline: '', status: 'rascunho', description: '' }

  const schema = Yup.object({
    title: Yup.string().required(t('common.required')).min(3, t('common.minChars', { n: 3 })),
    goal: Yup.number().required(t('common.required')).positive(t('common.positive')),
    deadline: Yup.string().required(t('common.required')),
    description: Yup.string().required(t('common.required')),
  })

  return (
    <>
      <PageHeader
        title={t('campaignsAdmin.title')}
        subtitle={t('campaignsAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('campaignsAdmin.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={campaigns} pageSize={8} />

      <ModalBase
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('campaignsAdmin.editTitle') : t('campaignsAdmin.new')}
        size="lg"
      >
        <Formik
          initialValues={initialValues}
          validationSchema={schema}
          enableReinitialize
          onSubmit={(values) => {
            if (editing) {
              updateCampaign(editing.id, { ...values, goal: Number(values.goal) })
              notify(t('campaignsAdmin.updated'))
            } else {
              createCampaign({
                ...values,
                goal: Number(values.goal),
                image: `https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&h=500&fit=crop&q=70&auto=format`,
              })
              notify(t('campaignsAdmin.created'))
            }
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="title" label={t('campaignsAdmin.form.title')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="cause" label={t('campaignsAdmin.form.cause')}>
                {CAUSES.map((c) => (
                  <option key={c} value={c}>
                    {t(`causes.${c}`)}
                  </option>
                ))}
              </SelectField>
              <SelectField name="status" label={t('campaignsAdmin.form.status')}>
                {(['rascunho', 'ativa', 'concluida'] as CampaignStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {t(`campaignStatus.${s}`)}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="goal" type="number" label={t('campaignsAdmin.form.goal')} />
              <TextField name="deadline" type="date" label={t('campaignsAdmin.form.deadline')} />
            </div>
            <TextAreaField name="description" rows={4} label={t('campaignsAdmin.form.description')} />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
