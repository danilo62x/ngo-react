import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CAMPAIGNS, DONATIONS, DONORS, PROJECTS, VOLUNTEERS } from '@/data/mock'
import type {
  Campaign,
  Donation,
  Donor,
  Project,
  Volunteer,
} from '@/data/types'
import type { CampaignFilters, DonationFilters } from '@/data/query'

let seq = 5000
const nextId = () => ++seq

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

interface NgoState {
  campaigns: Campaign[]
  donations: Donation[]
  donors: Donor[]
  projects: Project[]
  volunteers: Volunteer[]

  // Persisted filters
  campaignFilters: CampaignFilters
  donationFilters: DonationFilters
  setCampaignFilters: (patch: Partial<CampaignFilters>) => void
  setDonationFilters: (patch: Partial<DonationFilters>) => void
  resetCampaignFilters: () => void
  resetDonationFilters: () => void

  // Campaigns
  createCampaign: (c: Omit<Campaign, 'id' | 'slug' | 'raised' | 'donors'>) => Campaign
  updateCampaign: (id: number, patch: Partial<Campaign>) => void
  removeCampaign: (id: number) => void

  // Donations
  addDonation: (d: Omit<Donation, 'id' | 'date'>) => Donation

  // Projects
  addProject: (p: Omit<Project, 'id'>) => Project
  updateProject: (id: number, patch: Partial<Project>) => void

  reset: () => void
}

const DEFAULT_CAMPAIGN_FILTERS: CampaignFilters = { query: '', cause: '', status: '' }
const DEFAULT_DONATION_FILTERS: DonationFilters = {
  query: '',
  type: '',
  status: '',
  campaignId: null,
  period: 'all',
}

export const useNgoStore = create<NgoState>()(
  persist(
    (set, get) => ({
      campaigns: CAMPAIGNS,
      donations: DONATIONS,
      donors: DONORS,
      projects: PROJECTS,
      volunteers: VOLUNTEERS,

      campaignFilters: DEFAULT_CAMPAIGN_FILTERS,
      donationFilters: DEFAULT_DONATION_FILTERS,
      setCampaignFilters(patch) {
        set({ campaignFilters: { ...get().campaignFilters, ...patch } })
      },
      setDonationFilters(patch) {
        set({ donationFilters: { ...get().donationFilters, ...patch } })
      },
      resetCampaignFilters() {
        set({ campaignFilters: DEFAULT_CAMPAIGN_FILTERS })
      },
      resetDonationFilters() {
        set({ donationFilters: DEFAULT_DONATION_FILTERS })
      },

      createCampaign(c) {
        const id = nextId()
        const campaign: Campaign = { ...c, id, slug: `${slugify(c.title)}-${id}`, raised: 0, donors: 0 }
        set({ campaigns: [campaign, ...get().campaigns] })
        return campaign
      },
      updateCampaign(id, patch) {
        set({ campaigns: get().campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },
      removeCampaign(id) {
        set({ campaigns: get().campaigns.filter((c) => c.id !== id) })
      },

      addDonation(d) {
        const id = nextId()
        const donation: Donation = { ...d, id, date: new Date().toISOString().slice(0, 10) }
        set({ donations: [donation, ...get().donations] })
        // Reflect the contribution on its campaign totals.
        if (d.campaignId != null && d.status === 'confirmada') {
          set({
            campaigns: get().campaigns.map((c) =>
              c.id === d.campaignId
                ? { ...c, raised: c.raised + d.amount, donors: c.donors + 1 }
                : c
            ),
          })
        }
        return donation
      },

      addProject(p) {
        const id = nextId()
        const project: Project = { ...p, id }
        set({ projects: [project, ...get().projects] })
        return project
      },
      updateProject(id, patch) {
        set({ projects: get().projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      reset() {
        set({
          campaigns: CAMPAIGNS,
          donations: DONATIONS,
          donors: DONORS,
          projects: PROJECTS,
          volunteers: VOLUNTEERS,
          campaignFilters: DEFAULT_CAMPAIGN_FILTERS,
          donationFilters: DEFAULT_DONATION_FILTERS,
        })
      },
    }),
    {
      name: 'ng-ngo',
      partialize: (s) => ({
        campaigns: s.campaigns,
        donations: s.donations,
        donors: s.donors,
        projects: s.projects,
        volunteers: s.volunteers,
        campaignFilters: s.campaignFilters,
        donationFilters: s.donationFilters,
      }),
    }
  )
)
