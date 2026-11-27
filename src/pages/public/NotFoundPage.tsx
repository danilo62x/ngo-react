import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'
import BrandMark from '@/components/layout/BrandMark'

export default function NotFoundPage() {
  const { t } = useTranslation()
  usePageTitle('404')
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <BrandMark size={56} iconSize={28} />
      <p className="mt-8 text-7xl font-bold text-brand-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-heading">{t('notFound.title')}</h1>
      <p className="mt-2 max-w-md text-sm text-muted">{t('notFound.desc')}</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="home" size={16} />
          {t('notFound.home')}
        </Link>
        <Link to="/campanhas" className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          {t('nav.campaigns')}
        </Link>
      </div>
    </div>
  )
}
