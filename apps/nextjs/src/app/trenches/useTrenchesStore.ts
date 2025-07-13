import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { TrenchData } from "@shotgun/types/trenches"

import { env } from "~/env"

interface Actions {
  initializeStore: (trenches: Record<string, TrenchData>) => void
  updateTrenches: (trenches: Record<string, TrenchData>) => void
  clearTrenches: () => void
}

export interface TrenchesStoreState {
  trenches: Record<string, TrenchData>
  actions: Actions
}

const initialState: Omit<TrenchesStoreState, "actions"> = {
  trenches: {},
}

const useTrenchesStore = create<TrenchesStoreState>()(
  devtools(
    immer((set, _get) => ({
      ...initialState,
      actions: {
        initializeStore: (trenches) => {
          set({ trenches }, false, "initialize")
        },
        updateTrenches: (trenches) => {
          set(
            (state) => {
              state.trenches = { ...state.trenches, ...trenches }
            },
            false,
            "updateTrenches"
          )
        },
        clearTrenches: () => {
          set({ trenches: {} }, false, "clearTrenches")
        },
      },
    })),
    {
      name: "shotgun-trenches",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useTrenchesStore
