import { useTranslation } from 'react-i18next'
import { formatCurrency } from '@/lib/format'
import { PRESET_AMOUNTS } from '@/stores/donate'
import type { DonationType } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  amount: number
  recurrence: DonationType
  onAmount: (v: number) => void
  onRecurrence: (r: DonationType) => void
  /** Compact variant for the campaign-detail sidebar. */
  compact?: boolean
}

/** Amount presets + custom value + single/recurring toggle. */
export default function DonationForm({ amount, recurrence, onAmount, onRecurrence, compact = false }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const isPreset = PRESET_AMOUNTS.includes(amount)

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-heading">{t('donate.chooseAmount')}</p>
        <div className={`grid gap-2 ${compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-5'}`}>
          {PRESET_AMOUNTS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onAmount(v)}
              className={`focus-ring rounded-lg border py-2.5 text-sm font-semibold transition ${
                amount === v
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10'
                  : 'border-themed text-body hover:border-brand-300'
              }`}
            >
              {formatCurrency(v, lang)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="custom-amount" className="mb-2 block text-sm font-medium text-heading">
          {t('donate.customAmount')}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="dollar" size={18} />
          </span>
          <input
            id="custom-amount"
            type="number"
            min={1}
            value={isPreset ? '' : amount || ''}
            onChange={(e) => onAmount(Math.max(0, Number(e.target.value)))}
            placeholder={t('donate.customPlaceholder')}
            className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-heading">{t('donate.frequency')}</p>
        <div className="grid grid-cols-2 gap-2">
          {(['unica', 'recorrente'] as DonationType[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRecurrence(r)}
              className={`focus-ring flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition ${
                recurrence === r
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10'
                  : 'border-themed text-body hover:border-brand-300'
              }`}
            >
              <IconBase name={r === 'recorrente' ? 'repeat' : 'heart'} size={16} />
              {t(`donate.${r}`)}
            </button>
          ))}
        </div>
        {recurrence === 'recorrente' && (
          <p className="mt-2 text-xs text-muted">{t('donate.recurringHint')}</p>
        )}
      </div>
    </div>
  )
}
