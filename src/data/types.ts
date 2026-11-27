// ---- Domain types -------------------------------------------------------

/** Cause categories used across campaigns, projects and dashboard breakdowns. */
export type Cause = 'educacao' | 'saude' | 'meioAmbiente' | 'animais' | 'social'

export const CAUSES: Cause[] = ['educacao', 'saude', 'meioAmbiente', 'animais', 'social']

/** Icon + brand color per cause, used by cards, badges and charts. */
export const CAUSE_META: Record<Cause, { icon: string; color: string }> = {
  educacao: { icon: 'book-open', color: '#465fff' },
  saude: { icon: 'heart', color: '#f04438' },
  meioAmbiente: { icon: 'leaf', color: '#12b76a' },
  animais: { icon: 'paw', color: '#f79009' },
  social: { icon: 'users', color: '#7a5af8' },
}

export type CampaignStatus = 'ativa' | 'concluida' | 'rascunho'

export interface Campaign {
  id: number
  title: string
  slug: string
  cause: Cause
  goal: number
  raised: number
  donors: number
  image: string
  deadline: string // ISO date
  status: CampaignStatus
  description: string
  featured?: boolean
}

export type DonationType = 'unica' | 'recorrente'
export type DonationStatus = 'confirmada' | 'pendente' | 'falha'
export type PaymentMethod = 'card' | 'pix' | 'boleto'

export interface Donation {
  id: number
  donorId: number
  donorName: string
  campaignId: number | null
  campaignTitle: string
  amount: number
  type: DonationType
  date: string // ISO date
  status: DonationStatus
  method: PaymentMethod
}

export interface Donor {
  id: number
  name: string
  email: string
  phone: string
  avatar: string
  totalDonated: number
  donationCount: number
  recurring: boolean
  since: string // ISO date
}

export type ProjectStatus = 'andamento' | 'planejado' | 'concluido'

export interface Project {
  id: number
  name: string
  description: string
  cause: Cause
  budget: number
  spent: number
  progress: number // 0..100
  status: ProjectStatus
  volunteers: number
  startDate: string
}

export interface Volunteer {
  id: number
  name: string
  area: string
  avatar: string
  availability: 'integral' | 'parcial' | 'eventual'
  hours: number
}

// ---- Dashboard / analytics ---------------------------------------------

export interface CauseBreakdown {
  cause: Cause
  amount: number
}

export interface PeriodSeries {
  categories: string[]
  raised: number[]
  donors: number[]
}
