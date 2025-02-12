import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { Filters, PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { FilterKey, Pagination } from "@shotgun/types"

type Actions = {
  setFilters: (filters: Filters) => void
  resetFilters: () => void
  setPagination: (pagination: Pagination) => void
  resetPagination: () => void
}

export type PerpsStoreState = {
  filters: Filters
  pagination: Pagination[]
  actions: Actions
}

const initialState: Omit<PerpsStoreState, "actions"> = {
  filters: {
    [FilterKey.FIRST_OPEN_TRADE]: PERPS_FILTERS_DEFAULTS[FilterKey.FIRST_OPEN_TRADE],
    [FilterKey.AVG_VOLUME]: PERPS_FILTERS_DEFAULTS[FilterKey.AVG_VOLUME],
    [FilterKey.TRADE_COUNT]: PERPS_FILTERS_DEFAULTS[FilterKey.TRADE_COUNT],
    [FilterKey.WIN_RATE]: PERPS_FILTERS_DEFAULTS[FilterKey.WIN_RATE],
  },
  pagination: [[]],
}

const usePerpsStore = create<PerpsStoreState>()(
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
      name: "shotgun-perps",
      // enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default usePerpsStore
