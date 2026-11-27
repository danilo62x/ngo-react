import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'shield-check', key: 'transparency' },
  { icon: 'hand-heart', key: 'solidarity' },
  { icon: 'sprout', key: 'impact' },
  { icon: 'users', key: 'community' },
]

// Curated Unsplash people IDs para a equipe da ONG (verificados).
const _NP = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80']
const _nav = (i: number) => `https://images.unsplash.com/photo-${_NP[i]}?w=160&h=160&fit=crop&q=70&auto=format`
const TEAM = [
  { name: 'Marina Lopes', roleKey: 'director', seed: 'team1', avatar: _nav(0) },
  { name: 'Rafael Souza', roleKey: 'programs', seed: 'team2', avatar: _nav(1) },
  { name: 'Camila Dias', roleKey: 'finance', seed: 'team3', avatar: _nav(2) },
  { name: 'Bruno Antunes', roleKey: 'volunteers', seed: 'team4', avatar: _nav(3) },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))
  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50/60 to-transparent dark:from-brand-500/5">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('about.title')}</h1>
          <p className="mt-4 text-lg text-muted">{t('about.lead')}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="surface-card rounded-2xl border p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="target" size={24} />
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">{t('about.missionTitle')}</h2>
            <p className="mt-2 text-muted">{t('about.missionText')}</p>
          </div>
          <div className="surface-card rounded-2xl border p-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
              <IconBase name="globe" size={24} />
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">{t('about.visionTitle')}</h2>
            <p className="mt-2 text-muted">{t('about.visionText')}</p>
          </div>
        </div>

        <h2 className="mt-16 text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.key} className="surface-card rounded-2xl border p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={22} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
              <p className="mt-1.5 text-sm text-muted">{t(`about.values.${v.key}.text`)}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-16 text-center text-2xl font-bold text-heading">{t('about.teamTitle')}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((m) => (
            <div key={m.seed} className="surface-card rounded-2xl border p-6 text-center">
              <img
                src={m.avatar}
                alt={m.name}
                className="mx-auto h-20 w-20 rounded-full object-cover"
                loading="lazy"
              />
              <h3 className="mt-4 font-semibold text-heading">{m.name}</h3>
              <p className="text-sm text-muted">{t(`about.roles.${m.roleKey}`)}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-3xl bg-brand-500 p-10 text-center text-white">
          <h2 className="text-2xl font-bold">{t('about.ctaTitle')}</h2>
          <p className="mt-2 text-white/80">{t('about.ctaText')}</p>
          <Link to="/doar" className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            <IconBase name="heart" size={16} strokeWidth={2.2} />
            {t('common.donateNow')}
          </Link>
        </div>
      </section>
    </div>
  )
}
