import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { TrenchData } from "@shotgun/types/trenches"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"

interface Actions {
  initializeStore: () => Promise<void>
  fetchLatestTrenches: () => Promise<Record<string, TrenchData> | null>
  fetchGraduatingTrenches: () => Promise<Record<string, TrenchData> | null>
  fetchGraduatedTrenches: () => Promise<Record<string, TrenchData> | null>
  updateTrenches: (trenches: Record<string, TrenchData>) => void
  clearTrenches: () => void
}

export interface TrenchesStoreState {
  trenches: Record<string, TrenchData>
  isInitialized: boolean
  isInitializing: boolean
  isLoadingLatest: boolean
  isLoadingGraduating: boolean
  isLoadingGraduated: boolean
  actions: Actions
}

const initialState: Omit<TrenchesStoreState, "actions"> = {
  trenches: {},
  isInitialized: false,
  isInitializing: false,
  isLoadingLatest: false,
  isLoadingGraduating: false,
  isLoadingGraduated: false,
}

const useTrenchesStore = create<TrenchesStoreState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      actions: {
        initializeStore: async () => {
          const currentState = get()
          if (currentState.isInitialized || currentState.isInitializing) {
            return
          }

          set(
            (state) => {
              state.isInitializing = true
              state.isLoadingLatest = true
              state.isLoadingGraduating = true
              state.isLoadingGraduated = true
            },
            false,
            "setInitializing"
          )

          try {
            const [latestResult, graduatingResult, graduatedResult] = await Promise.allSettled([
              get().actions.fetchLatestTrenches(),
              get().actions.fetchGraduatingTrenches(),
              get().actions.fetchGraduatedTrenches(),
            ])

            const allTrenches: Record<string, TrenchData> = {}

            if (latestResult.status === "fulfilled" && latestResult.value !== null) {
              Object.assign(allTrenches, latestResult.value)
            }
            if (graduatingResult.status === "fulfilled" && graduatingResult.value !== null) {
              Object.assign(allTrenches, graduatingResult.value)
            }
            if (graduatedResult.status === "fulfilled" && graduatedResult.value !== null) {
              Object.assign(allTrenches, graduatedResult.value)
            }

            set(
              (state) => {
                state.trenches = allTrenches
                state.isInitialized = true
                state.isInitializing = false
                state.isLoadingLatest = false
                state.isLoadingGraduating = false
                state.isLoadingGraduated = false
              },
              false,
              "setInitialized"
            )
          } catch (error) {
            console.error("Error during store initialization:", error)
            set(
              (state) => {
                state.isInitializing = false
                state.isLoadingLatest = false
                state.isLoadingGraduating = false
                state.isLoadingGraduated = false
              },
              false,
              "setInitializingError"
            )
          }
        },
        fetchLatestTrenches: async (): Promise<Record<string, TrenchData> | null> => {
          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/trenches/latest`,
              window.location.origin
            )
            const res = await fetch(url.toString())

            if (!res.ok) throw new Error("Failed to fetch latest trenches")

            const data = (await res.json()) as TrenchData[]

            return data.reduce(
              (acc, trench) => {
                acc[trench.token_address] = trench
                return acc
              },
              {} as Record<string, TrenchData>
            )
          } catch (error) {
            console.error("Error fetching latest trenches:", error)
            return null
          }
        },
        fetchGraduatingTrenches: async (): Promise<Record<string, TrenchData> | null> => {
          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/trenches/graduating`,
              window.location.origin
            )
            const res = await fetch(url.toString())

            if (!res.ok) throw new Error("Failed to fetch graduating trenches")

            const data = (await res.json()) as TrenchData[]

            return data.reduce(
              (acc, trench) => {
                acc[trench.token_address] = trench
                return acc
              },
              {} as Record<string, TrenchData>
            )
          } catch (error) {
            console.error("Error fetching graduating trenches:", error)
            return null
          }
        },
        fetchGraduatedTrenches: async (): Promise<Record<string, TrenchData> | null> => {
          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/trenches/graduated`,
              window.location.origin
            )
            const res = await fetch(url.toString())

            if (!res.ok) throw new Error("Failed to fetch graduated trenches")

            const data = (await res.json()) as TrenchData[]

            return data.reduce(
              (acc, trench) => {
                acc[trench.token_address] = trench
                return acc
              },
              {} as Record<string, TrenchData>
            )
          } catch (error) {
            console.error("Error fetching graduated trenches:", error)
            return null
          }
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
