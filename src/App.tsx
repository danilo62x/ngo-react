import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Public site (navbar + footer)
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const CampaignsPage = lazy(() => import('@/pages/public/CampaignsPage'))
const CampaignDetailPage = lazy(() => import('@/pages/public/CampaignDetailPage'))
const DonatePage = lazy(() => import('@/pages/public/DonatePage'))
const TransparencyPage = lazy(() => import('@/pages/public/TransparencyPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Auth (blank layout)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// App (authenticated, sidebar layout)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const AppCampaignsPage = lazy(() => import('@/pages/app/CampaignsPage'))
const DonationsPage = lazy(() => import('@/pages/app/DonationsPage'))
const DonorsPage = lazy(() => import('@/pages/app/DonorsPage'))
const ProjectsPage = lazy(() => import('@/pages/app/ProjectsPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'ONG — Doações & Campanhas'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/campanhas" element={<CampaignsPage />} />
          <Route path="/campanhas/:slug" element={<CampaignDetailPage />} />
          <Route path="/doar" element={<DonatePage />} />
          <Route path="/transparencia" element={<TransparencyPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Auth (blank layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* App (guarded, sidebar layout) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="campanhas" element={<AppCampaignsPage />} />
          <Route path="doacoes" element={<DonationsPage />} />
          <Route path="doadores" element={<DonorsPage />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
