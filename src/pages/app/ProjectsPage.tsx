import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useNgoStore } from '@/stores/ngo'
import { useUiStore } from '@/stores/ui'
import { CAUSES, type Cause, type ProjectStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ProjectCard from '@/components/ngo/ProjectCard'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

interface FormValues {
  name: string
  cause: Cause
  budget: number
  description: string
  status: ProjectStatus
}

const AVAIL_COLOR: Record<string, 'success' | 'warning' | 'gray'> = {
  integral: 'success',
  parcial: 'warning',
  eventual: 'gray',
}

export default function ProjectsPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.projects'))
  const projects = useNgoStore((s) => s.projects)
  const volunteers = useNgoStore((s) => s.volunteers)
  const addProject = useNgoStore((s) => s.addProject)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)

  const schema = Yup.object({
    name: Yup.string().required(t('common.required')).min(3, t('common.minChars', { n: 3 })),
    budget: Yup.number().required(t('common.required')).positive(t('common.positive')),
    description: Yup.string().required(t('common.required')),
  })

  return (
    <>
      <PageHeader
        title={t('projectsAdmin.title')}
        subtitle={t('projectsAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('projectsAdmin.new')}
          </button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>

      {/* Volunteers */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-heading">{t('projectsAdmin.volunteersTitle')}</h2>
        <p className="mt-1 text-sm text-muted">{t('projectsAdmin.volunteersSubtitle')}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {volunteers.map((v) => (
            <div key={v.id} className="surface-card flex items-center gap-3 rounded-2xl border p-4">
              <Avatar src={v.avatar} name={v.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-heading">{v.name}</p>
                <p className="text-xs text-muted">{v.area}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge color={AVAIL_COLOR[v.availability]}>{t(`volunteers.availability.${v.availability}`)}</Badge>
                  <span className="text-xs text-muted">{t('volunteers.hours', { count: v.hours })}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('projectsAdmin.new')} size="lg">
        <Formik
          initialValues={{ name: '', cause: 'educacao', budget: 50000, description: '', status: 'planejado' } as FormValues}
          validationSchema={schema}
          onSubmit={(values) => {
            addProject({
              ...values,
              budget: Number(values.budget),
              spent: 0,
              progress: 0,
              volunteers: 0,
              startDate: new Date().toISOString().slice(0, 10),
            })
            notify(t('projectsAdmin.created'))
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="name" label={t('projectsAdmin.form.name')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="cause" label={t('projectsAdmin.form.cause')}>
                {CAUSES.map((c) => (
                  <option key={c} value={c}>
                    {t(`causes.${c}`)}
                  </option>
                ))}
              </SelectField>
              <SelectField name="status" label={t('projectsAdmin.form.status')}>
                {(['planejado', 'andamento', 'concluido'] as ProjectStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {t(`projectStatus.${s}`)}
                  </option>
                ))}
              </SelectField>
            </div>
            <TextField name="budget" type="number" label={t('projectsAdmin.form.budget')} />
            <TextAreaField name="description" rows={3} label={t('projectsAdmin.form.description')} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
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
