import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { Pagination } from "@shotgun/types"
import { Filters } from "@shotgun/types/filters"

import { PerpsFilterKey } from "../../types/src/perps"

type Actions = {
  setFilters: (filters: Filters<PerpsFilterKey>) => void
  resetFilters: () => void

  setPagination: (pagination: Pagination) => void
  resetPagination: () => void
}

export type PerpsStoreState = {
  filters: Filters<PerpsFilterKey>
  pagination: Pagination[]
  actions: Actions
}

const initialState: Omit<PerpsStoreState, "actions"> = {
  filters: {
    // [PerpsFilterKey.AVG_VOLUME]: PERPS_FILTERS_DEFAULTS[PerpsFilterKey.AVG_VOLUME],
    [PerpsFilterKey.TRADE_COUNT]: PERPS_FILTERS_DEFAULTS[PerpsFilterKey.TRADE_COUNT],
    [PerpsFilterKey.WIN_RATE]: PERPS_FILTERS_DEFAULTS[PerpsFilterKey.WIN_RATE],
    [PerpsFilterKey.FIRST_OPEN_TRADE]: PERPS_FILTERS_DEFAULTS[PerpsFilterKey.FIRST_OPEN_TRADE],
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
