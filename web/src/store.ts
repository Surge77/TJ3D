import { create } from 'zustand'

// Global interaction state shared between the canvas and the HTML overlay.
interface StoreState {
  /** Id of the item whose detail is open, or null. */
  active: string | null
  setActive: (id: string | null) => void
}

export const useStore = create<StoreState>((set) => ({
  active: null,
  setActive: (id) => set({ active: id }),
}))
