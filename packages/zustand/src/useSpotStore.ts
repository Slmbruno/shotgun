import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { Filters, spot_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { FilterKey, Pagination } from "@shotgun/types"

type Actions = {
  setFilters: (filters: Filters) => void
  resetFilters: () => void
  setPagination: (pagination: Pagination) => void
  resetPagination: () => void
}

export type SpotStoreState = {
  filters: Filters
  pagination: Pagination[]
  actions: Actions
}

const initialState: Omit<SpotStoreState, "actions"> = {
  filters: {
    [FilterKey.PNL]: spot_FILTERS_DEFAULTS[FilterKey.PNL],
    [FilterKey.ROI]: spot_FILTERS_DEFAULTS[FilterKey.ROI],
    [FilterKey.WIN_RATE]: spot_FILTERS_DEFAULTS[FilterKey.WIN_RATE],
  },
  pagination: [[]],
}

const useSpotStore = create<SpotStoreState>()(
  devtools(
    immer((set) => ({
      ...initialState,
      actions: {
        resetPagination: () => {
          set({ pagination: [[]] }, false, `resetPagination`)
        },
        setPagination: (pagination) => {
          set(
            (state) => ({ ...state, pagination: [...state.pagination, pagination] }),
            false,
            `setPagination`
          )
        },
        resetFilters: () => {
          set((state) => ({ ...state, filters: initialState.filters }), false, `resetFilters`)
        },
        setFilters: (newFilters) => {
          set({ filters: newFilters }, false, `setFilters`)
        },
      },
    })),
    {
      name: "shotgun-spot",
      // enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSpotStore
