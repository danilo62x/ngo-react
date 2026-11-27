import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DonationType } from '@/data/types'

/** Suggested donation amounts shown as preset chips. */
export const PRESET_AMOUNTS = [25, 50, 100, 250, 500]

export interface DonationDraft {
  amount: number
  recurrence: DonationType
  campaignId: number | null
}

interface DonateState extends DonationDraft {
  setAmount: (amount: number) => void
  setRecurrence: (r: DonationType) => void
  setCampaign: (id: number | null) => void
  /** Seed the draft (e.g. coming from a campaign's suggested amount). */
  start: (patch: Partial<DonationDraft>) => void
  reset: () => void
}

const DEFAULT: DonationDraft = { amount: 100, recurrence: 'unica', campaignId: null }

export const useDonateStore = create<DonateState>()(
  persist(
    (set) => ({
      ...DEFAULT,
      setAmount(amount) {
        set({ amount })
      },
      setRecurrence(recurrence) {
        set({ recurrence })
      },
      setCampaign(campaignId) {
        set({ campaignId })
      },
      start(patch) {
        set({ ...patch })
      },
      reset() {
        set(DEFAULT)
      },
    }),
    { name: 'ng-donate' }
  )
)
