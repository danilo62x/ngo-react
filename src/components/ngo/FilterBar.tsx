import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface SelectConfig {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder: string
}

interface Props {
  search?: { value: string; onChange: (v: string) => void; placeholder?: string }
  selects?: SelectConfig[]
  onReset?: () => void
  children?: ReactNode
}

/** Reusable search + select filter row. */
export default function FilterBar({ search, selects = [], onReset, children }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-3">
      {search && (
        <div className="relative min-w-[200px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={16} />
          </span>
          <input
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? t('common.search')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>
      )}
      {selects.map((s, i) => (
        <select
          key={i}
          value={s.value}
          onChange={(e) => s.onChange(e.target.value)}
          className="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        >
          <option value="">{s.placeholder}</option>
          {s.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
      {children}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="refresh-cw" size={15} />
          {t('common.clear')}
        </button>
      )}
    </div>
  )
}
