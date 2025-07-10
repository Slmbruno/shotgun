import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { Pagination } from "@shotgun/types"
import { Filters } from "@shotgun/types/filters"
import { SpotFilterKey } from "@shotgun/types/spot"

type Actions = {
  setFilters: (filters: Filters<SpotFilterKey>) => void
  resetFilters: () => void

  setPagination: (pagination: Pagination) => void
  resetPagination: () => void
}

export type SpotStoreState = {
  filters: Filters<SpotFilterKey>
  pagination: Pagination[]
  actions: Actions
}

const initialState: Omit<SpotStoreState, "actions"> = {
  filters: {
    // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
    [SpotFilterKey.PNL]: SPOT_FILTERS_DEFAULTS[SpotFilterKey.PNL],
    [SpotFilterKey.AVG_ORDER]: SPOT_FILTERS_DEFAULTS[SpotFilterKey.AVG_ORDER],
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
          set({ filters: initialState.filters }, false, `resetFilters`)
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
