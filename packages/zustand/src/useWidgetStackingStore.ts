import { create } from "zustand"

export type WidgetId = "pnlTracker" | "walletTracker" | "trenches" | "topMovers"

interface WidgetStackingState {
  openWidgets: WidgetId[]
  actions: {
    registerWidget: (id: WidgetId) => void
    unregisterWidget: (id: WidgetId) => void
    bringToFront: (id: WidgetId) => void
  }
}

const useWidgetStackingStore = create<WidgetStackingState>((set) => ({
  openWidgets: [],
  actions: {
    registerWidget: (id: WidgetId) => {
      set((state) => {
        const filtered = state.openWidgets.filter((w) => w !== id)
        return { openWidgets: [...filtered, id] }
      })
    },
    unregisterWidget: (id: WidgetId) => {
      set((state) => ({
        openWidgets: state.openWidgets.filter((w) => w !== id),
      }))
    },
    bringToFront: (id: WidgetId) => {
      set((state) => {
        const filtered = state.openWidgets.filter((w) => w !== id)
        return { openWidgets: [...filtered, id] }
      })
    },
  },
}))

export default useWidgetStackingStore
