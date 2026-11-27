import type {
  Campaign,
  Cause,
  CauseBreakdown,
  Donation,
  DonationStatus,
  DonationType,
  Donor,
  PeriodSeries,
} from './types'
import { CAUSES } from './types'

// ---- Campaigns ----------------------------------------------------------

export interface CampaignFilters {
  query?: string
  cause?: Cause | ''
  status?: string
}

export function filterCampaigns(list: Campaign[], f: CampaignFilters): Campaign[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    )
  }
  if (f.cause) out = out.filter((c) => c.cause === f.cause)
  if (f.status) out = out.filter((c) => c.status === f.status)
  return out
}

export function findCampaign(list: Campaign[], slug: string): Campaign | undefined {
  return list.find((c) => c.slug === slug)
}

/** Progress 0..100 of a campaign's goal. */
export function goalProgress(c: Campaign): number {
  if (c.goal <= 0) return 0
  return Math.min(100, Math.round((c.raised / c.goal) * 100))
}

export function activeCampaigns(list: Campaign[]): Campaign[] {
  return list.filter((c) => c.status === 'ativa')
}

export function featuredCampaigns(list: Campaign[]): Campaign[] {
  return list.filter((c) => c.featured && c.status === 'ativa')
}

// ---- Donations ----------------------------------------------------------

export interface DonationFilters {
  query?: string
  type?: DonationType | ''
  status?: DonationStatus | ''
  campaignId?: number | null
  period?: '30' | '90' | '365' | 'all' | ''
}

export function filterDonations(list: Donation[], f: DonationFilters): Donation[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (d) => d.donorName.toLowerCase().includes(q) || d.campaignTitle.toLowerCase().includes(q)
    )
  }
  if (f.type) out = out.filter((d) => d.type === f.type)
  if (f.status) out = out.filter((d) => d.status === f.status)
  if (f.campaignId != null) out = out.filter((d) => d.campaignId === f.campaignId)
  if (f.period && f.period !== 'all') {
    const days = Number(f.period)
    const cutoff = Date.now() - days * 86400000
    out = out.filter((d) => new Date(d.date).getTime() >= cutoff)
  }
  return out
}

export function donationsByDonor(list: Donation[], donorId: number): Donation[] {
  return list
    .filter((d) => d.donorId === donorId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export function recentDonations(list: Donation[], limit = 5): Donation[] {
  return [...list].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, limit)
}

// ---- Donors -------------------------------------------------------------

export function topDonors(list: Donor[], limit = 5): Donor[] {
  return [...list].sort((a, b) => b.totalDonated - a.totalDonated).slice(0, limit)
}

export function searchDonors(list: Donor[], query: string): Donor[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter((d) => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q))
}

// ---- Dashboard metrics --------------------------------------------------

export interface NgoMetrics {
  monthRaised: number
  activeDonors: number
  recurringDonations: number
  activeCampaigns: number
  goalProgress: number // weighted % across active campaigns
}

export function computeMetrics(
  campaigns: Campaign[],
  donations: Donation[],
  donors: Donor[]
): NgoMetrics {
  const monthCutoff = Date.now() - 30 * 86400000
  const monthRaised = donations
    .filter((d) => d.status === 'confirmada' && new Date(d.date).getTime() >= monthCutoff)
    .reduce((s, d) => s + d.amount, 0)

  const active = campaigns.filter((c) => c.status === 'ativa')
  const totalGoal = active.reduce((s, c) => s + c.goal, 0)
  const totalRaised = active.reduce((s, c) => s + c.raised, 0)

  return {
    monthRaised,
    activeDonors: donors.filter((d) => d.donationCount > 0).length,
    recurringDonations: donations.filter((d) => d.type === 'recorrente').length,
    activeCampaigns: active.length,
    goalProgress: totalGoal <= 0 ? 0 : Math.min(100, Math.round((totalRaised / totalGoal) * 100)),
  }
}

/** Amount raised per cause (from campaigns), ordered, non-zero kept. */
export function byCause(campaigns: Campaign[]): CauseBreakdown[] {
  return CAUSES.map((cause) => ({
    cause,
    amount: campaigns.filter((c) => c.cause === cause).reduce((s, c) => s + c.raised, 0),
  })).filter((b) => b.amount > 0)
}

/** Period series for the dashboard area chart. */
export function raisedSeries(series: PeriodSeries) {
  return {
    categories: series.categories,
    raised: series.raised,
    donors: series.donors,
  }
}

// ---- Pagination ---------------------------------------------------------

export function paginate<T>(list: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage
  return list.slice(start, start + perPage)
}

export function totalPages(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage))
}
