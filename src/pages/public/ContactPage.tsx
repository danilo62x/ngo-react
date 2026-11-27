import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'

const CHANNELS = [
  { icon: 'mail', key: 'email', value: 'contato@institutosemear.org' },
  { icon: 'phone', key: 'phone', value: '+55 (11) 4000-1234' },
  { icon: 'map-pin', key: 'address', value: 'Av. Paulista, 1000 — São Paulo, SP' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.contact'))
  const notify = useUiStore((s) => s.notifySuccess)
  const [sent, setSent] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSent(true)
    notify(t('contact.success'))
    ;(e.target as HTMLFormElement).reset()
    setTimeout(() => setSent(false), 3000)
  }

  const inputClass =
    'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body'

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {CHANNELS.map((c) => (
            <div key={c.key} className="surface-card flex items-center gap-4 rounded-2xl border p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={c.icon} size={20} />
              </span>
              <div>
                <p className="text-sm font-medium text-heading">{t(`contact.${c.key}`)}</p>
                <p className="text-sm text-muted">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="surface-card space-y-4 rounded-2xl border p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.name')}</label>
              <input required className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.emailLabel')}</label>
              <input type="email" required className={inputClass} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.subject')}</label>
            <input required className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('contact.message')}</label>
            <textarea required rows={5} className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
          </div>
          <button
            type="submit"
            disabled={sent}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            <IconBase name={sent ? 'check' : 'mail'} size={16} />
            {sent ? t('contact.sent') : t('contact.send')}
          </button>
        </form>
      </div>
    </div>
  )
}
