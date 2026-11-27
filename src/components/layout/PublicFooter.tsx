import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import BrandMark from './BrandMark'

export default function PublicFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-themed bg-card-bg surface-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('footer.tagline')}</p>
            <Link
              to="/doar"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="heart" size={16} strokeWidth={2.2} />
              {t('common.donateNow')}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm sm:grid-cols-3">
            <Link to="/campanhas" className="text-muted transition hover:text-brand-600">{t('nav.campaigns')}</Link>
            <Link to="/transparencia" className="text-muted transition hover:text-brand-600">{t('nav.transparency')}</Link>
            <Link to="/sobre" className="text-muted transition hover:text-brand-600">{t('nav.about')}</Link>
            <Link to="/contato" className="text-muted transition hover:text-brand-600">{t('nav.contact')}</Link>
            <Link to="/login" className="text-muted transition hover:text-brand-600">{t('nav.login')}</Link>
            <a href="#" className="text-muted transition hover:text-brand-600">{t('footer.privacy')}</a>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">© {year} {t('brand')}. {t('footer.rights')}</p>
          <div className="flex items-center gap-3">
            {['globe', 'mail', 'phone'].map((icon) => (
              <a
                key={icon}
                href="#"
                aria-label={icon}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={icon} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
