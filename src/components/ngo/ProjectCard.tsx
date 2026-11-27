import { useTranslation } from 'react-i18next'
import type { Project } from '@/data/types'
import { CAUSE_META } from '@/data/types'
import { formatCurrency, percent } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import ProgressBar from './ProgressBar'
import StatusPill from './StatusPill'

interface Props {
  project: Project
}

export default function ProjectCard({ project }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const meta = CAUSE_META[project.cause]
  const spentPct = percent(project.spent, project.budget)

  return (
    <article className="surface-card flex flex-col rounded-2xl border p-5 shadow-theme-sm">
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}
        >
          <IconBase name={meta.icon} size={22} />
        </span>
        <StatusPill status={project.status} kind="projectStatus" />
      </div>

      <h3 className="mt-4 font-semibold text-heading">{project.name}</h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-muted">{project.description}</p>

      <div className="mt-4 space-y-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted">{t('projects.progress')}</span>
            <span className="font-medium text-heading">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} color={project.status === 'concluido' ? 'success' : 'brand'} />
        </div>

        <div className="flex items-center justify-between text-sm">
          <div>
            <p className="text-xs text-muted">{t('projects.budget')}</p>
            <p className="font-semibold text-heading">{formatCurrency(project.budget, lang)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">{t('projects.spent')}</p>
            <p className="font-semibold text-heading">{formatCurrency(project.spent, lang)} <span className="text-xs font-normal text-muted">({spentPct}%)</span></p>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-themed pt-3 text-xs text-muted">
          <IconBase name="users" size={14} />
          {t('projects.volunteersCount', { count: project.volunteers })}
        </div>
      </div>
    </article>
  )
}
