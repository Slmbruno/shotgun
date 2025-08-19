import { z } from "zod"
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { Market, TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { createOrUpdateUserStorage } from "@shotgun/zustand"

import { trenchesApiBaseUrl } from "~/constants"
import { env } from "~/env"

// Zod schemas for validation
const MinMaxFilterSchema = z.object({
  min: z.number().nullable(),
  max: z.number().nullable(),
})

const TrenchFiltersSchema = z.object({
  markets: z.array(z.nativeEnum(Market)),
  include: z.array(z.string()),
  exclude: z.array(z.string()),
  caEndsInPump: z.boolean().nullable(),
  dexPaid: z.boolean().nullable(),
  curvePercent: MinMaxFilterSchema,
  age: MinMaxFilterSchema,
  top10Percent: MinMaxFilterSchema,
  devPercent: MinMaxFilterSchema,
  snipersPercent: MinMaxFilterSchema,
  insidersPercent: MinMaxFilterSchema,
  holders: MinMaxFilterSchema,
  devMigrations: MinMaxFilterSchema,
  liquidityUsd: MinMaxFilterSchema,
  volumeUsd: MinMaxFilterSchema,
  marketCapUsd: MinMaxFilterSchema,
  globalFeesSol: MinMaxFilterSchema,
  txns: MinMaxFilterSchema,
  buys: MinMaxFilterSchema,
  sells: MinMaxFilterSchema,
  discord: z.boolean().nullable(),
  twitter: z.boolean().nullable(),
  website: z.boolean().nullable(),
  telegram: z.boolean().nullable(),
  anySocial: z.boolean().nullable(),
})

const FiltersRecordSchema = z.object({
  [CurveStatus.LATEST]: TrenchFiltersSchema,
  [CurveStatus.GRADUATING]: TrenchFiltersSchema,
  [CurveStatus.GRADUATED]: TrenchFiltersSchema,
})

// Helper function to validate and merge with defaults
const validateFilters = (data: unknown): Record<CurveStatus, TrenchFilters> => {
  try {
    return FiltersRecordSchema.parse(data)
  } catch {
    // If validation fails completely, return defaults
    return {
      [CurveStatus.LATEST]: TRENCHES_FILTERS_DEFAULT,
      [CurveStatus.GRADUATING]: TRENCHES_FILTERS_DEFAULT,
      [CurveStatus.GRADUATED]: TRENCHES_FILTERS_DEFAULT,
    }
  }
}

export const TRENCHES_FILTERS_DEFAULT: TrenchFilters = {
  markets: [],
  include: [],
  exclude: [],
  caEndsInPump: false,
  dexPaid: false,
  curvePercent: { min: null, max: null },
  age: { min: null, max: null },
  top10Percent: { min: null, max: null },
  devPercent: { min: null, max: null },
  snipersPercent: { min: null, max: null },
  insidersPercent: { min: null, max: null },
  holders: { min: null, max: null },
  devMigrations: { min: null, max: null },
  liquidityUsd: { min: null, max: null },
  volumeUsd: { min: null, max: null },
  marketCapUsd: { min: null, max: null },
  globalFeesSol: { min: null, max: null },
  txns: { min: null, max: null },
  buys: { min: null, max: null },
  sells: { min: null, max: null },
  discord: false,
  twitter: false,
  website: false,
  telegram: false,
  anySocial: false,
}

const mapFiltersToApi = (filters: TrenchFilters) => {
  return {
    include: filters.include,
    exclude: filters.exclude,
    curve_percent_min: filters.curvePercent.min,
    curve_percent_max: filters.curvePercent.max,
    markets: filters.markets,
    dex_paid: filters.dexPaid,
    ca_ends_in_pump: filters.caEndsInPump,
    min_age: filters.age.min ? filters.age.min * 60 : null,
    max_age: filters.age.max ? filters.age.max * 60 : null,
    top_10_percent_min: filters.top10Percent.min,
    top_10_percent_max: filters.top10Percent.max,
    dev_percent_min: filters.devPercent.min,
    dev_percent_max: filters.devPercent.max,
    snipers_percent_min: filters.snipersPercent.min,
    snipers_percent_max: filters.snipersPercent.max,
    insiders_percent_min: filters.insidersPercent.min,
    insiders_percent_max: filters.insidersPercent.max,
    holders_min: filters.holders.min,
    holders_max: filters.holders.max,
    dev_migrations_min: filters.devMigrations.min,
    dev_migrations_max: filters.devMigrations.max,
    liquidity_usd_min: filters.liquidityUsd.min,
    liquidity_usd_max: filters.liquidityUsd.max,
    volume_usd_min: filters.volumeUsd.min,
    volume_usd_max: filters.volumeUsd.max,
    market_cap_usd_min: filters.marketCapUsd.min,
    market_cap_usd_max: filters.marketCapUsd.max,
    global_fees_sol_min: filters.globalFeesSol.min,
    global_fees_sol_max: filters.globalFeesSol.max,
    txns_min: filters.txns.min,
    txns_max: filters.txns.max,
    buys_min: filters.buys.min,
    buys_max: filters.buys.max,
    sells_min: filters.sells.min,
    sells_max: filters.sells.max,
    discord: filters.discord,
    twitter: filters.twitter,
    website: filters.website,
    telegram: filters.telegram,
    any_social: filters.anySocial,
  }
}

interface Actions {
  initializeStore: (baseUrl: string, authToken: string | null) => Promise<void>
  fetchLatestTrenches: () => Promise<Record<string, TrenchData> | null>
  fetchGraduatingTrenches: () => Promise<Record<string, TrenchData> | null>
  fetchGraduatedTrenches: () => Promise<Record<string, TrenchData> | null>
  updateTrenches: (trenches: Record<string, TrenchData>) => void
  clearTrenches: () => void
  setFilters: (allFilters: Record<CurveStatus, TrenchFilters>) => void
  setFiltersForType: (trenchType: CurveStatus, filters: TrenchFilters) => Promise<void>
  saveFilters: () => Promise<void>
}

export type MinMaxFilter = {
  min: number | null
  max: number | null
}

export type TrenchFilters = {
  markets: Market[]
  dexPaid: boolean | null
  include: string[]
  exclude: string[]
  caEndsInPump: boolean | null
  curvePercent: MinMaxFilter
  age: MinMaxFilter
  top10Percent: MinMaxFilter
  devPercent: MinMaxFilter
  snipersPercent: MinMaxFilter
  insidersPercent: MinMaxFilter
  holders: MinMaxFilter
  devMigrations: MinMaxFilter
  liquidityUsd: MinMaxFilter
  volumeUsd: MinMaxFilter
  marketCapUsd: MinMaxFilter
  globalFeesSol: MinMaxFilter
  txns: MinMaxFilter
  buys: MinMaxFilter
  sells: MinMaxFilter
  discord: boolean | null
  twitter: boolean | null
  website: boolean | null
  telegram: boolean | null
  anySocial: boolean | null
}

export interface TrenchesStoreState {
  trenches: Record<string, TrenchData>
  filters: Record<CurveStatus, TrenchFilters>
  isLoading: boolean
  isSaving: boolean
  error: string | null
  isInitialized: boolean
  isInitializing: boolean
  isLoadingLatest: boolean
  isLoadingGraduating: boolean
  isLoadingGraduated: boolean
  isSavingFilters: boolean
  filtersError: string | null
  actions: Actions
}

const initialState: Omit<
  TrenchesStoreState,
  | "actions"
  | "isLoading"
  | "isSaving"
  | "error"
  | "isInitialized"
  | "isInitializing"
  | "isLoadingLatest"
  | "isLoadingGraduating"
  | "isLoadingGraduated"
  | "isSavingFilters"
  | "filtersError"
> = {
  trenches: {},
  filters: {
    [CurveStatus.LATEST]: TRENCHES_FILTERS_DEFAULT,
    [CurveStatus.GRADUATING]: TRENCHES_FILTERS_DEFAULT,
    [CurveStatus.GRADUATED]: TRENCHES_FILTERS_DEFAULT,
  },
}

const TRENCHES_FILTERS_STORAGE_KEY = "shotgun-trench-filters"

let apiConfig: { baseUrl: string; authToken: string | null } | null = null

const useTrenchesStore = create<TrenchesStoreState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      isLoading: false,
      isSaving: false,
      error: null,
      isInitialized: false,
      isInitializing: false,
      isLoadingLatest: false,
      isLoadingGraduating: false,
      isLoadingGraduated: false,
      isSavingFilters: false,
      filtersError: null,
      actions: {
        initializeStore: async (baseUrl, authToken) => {
          const currentState = get()

          if (currentState.isInitialized || currentState.isInitializing) {
            return
          }

          apiConfig = { baseUrl, authToken }

          set((state) => {
            state.isInitializing = true
            state.isLoadingLatest = true
            state.isLoadingGraduating = true
            state.isLoadingGraduated = true
            state.error = null
            state.filtersError = null
          })

          try {
            if (authToken) {
              try {
                const response = await fetch(
                  `${baseUrl}/user-storage/${TRENCHES_FILTERS_STORAGE_KEY}`,
                  {
                    headers: {
                      Authorization: `Bearer ${authToken}`,
                    },
                  }
                )

                if (response.ok) {
                  const filters = (await response.json()) as { data: string }

                  try {
                    const parsedData: unknown = JSON.parse(filters.data)
                    const validatedFilters = validateFilters(parsedData)

                    set((state) => {
                      state.filters = validatedFilters
                    })
                  } catch (parseError) {
                    console.warn("Could not parse filter data, using defaults:", parseError)
                    // Keep the default filters from initialState
                  }
                }
              } catch (error) {
                console.warn("Could not load saved filters:", error)
              }
            }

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

            set((state) => {
              state.trenches = allTrenches
              state.isInitialized = true
              state.isInitializing = false
              state.isLoadingLatest = false
              state.isLoadingGraduating = false
              state.isLoadingGraduated = false
            })
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)
            console.error("Error during store initialization:", error)
            set((state) => {
              state.isInitializing = false
              state.isLoadingLatest = false
              state.isLoadingGraduating = false
              state.isLoadingGraduated = false
              state.error = errorMessage
              state.isInitialized = true
            })
          }
        },
        fetchLatestTrenches: async (): Promise<Record<string, TrenchData> | null> => {
          const filters = get().filters[CurveStatus.LATEST]

          try {
            const url = new URL(
              `${trenchesApiBaseUrl}/tokens/trenches/latest`,
              window.location.origin
            )

            const reqInit = {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(mapFiltersToApi(filters)),
            }

            const res = await fetch(url.toString(), reqInit)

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
          const filters = get().filters[CurveStatus.GRADUATING]

          try {
            const url = new URL(
              `${trenchesApiBaseUrl}/tokens/trenches/graduating`,
              window.location.origin
            )

            const reqInit = {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(mapFiltersToApi(filters)),
            }

            const res = await fetch(url.toString(), reqInit)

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
          const filters = get().filters[CurveStatus.GRADUATED]

          try {
            const url = new URL(
              `${trenchesApiBaseUrl}/tokens/trenches/graduated`,
              window.location.origin
            )

            const reqInit = {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(mapFiltersToApi(filters)),
            }

            const res = await fetch(url.toString(), reqInit)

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
          console.log("🔄 Store updateTrenches called", {
            newTrenchesCount: Object.keys(trenches).length,
            currentTrenchesCount: Object.keys(get().trenches).length,
          })
          set((state) => {
            state.trenches = { ...state.trenches, ...trenches }
          })
        },
        clearTrenches: () => {
          set({ trenches: {} })
        },
        setFilters: (filters) => {
          set((state) => {
            state.filters = filters
          })
          setTimeout(() => void get().actions.saveFilters(), 0)
        },
        setFiltersForType: async (trenchType, filters) => {
          set((state) => {
            state.filters[trenchType] = filters
          })

          set((state) => {
            if (trenchType === CurveStatus.LATEST) {
              state.isLoadingLatest = true
            } else if (trenchType === CurveStatus.GRADUATING) {
              state.isLoadingGraduating = true
            } else {
              state.isLoadingGraduated = true
            }
          })

          try {
            let newTrenches: Record<string, TrenchData> | null = null

            if (trenchType === CurveStatus.LATEST) {
              newTrenches = await get().actions.fetchLatestTrenches()
            } else if (trenchType === CurveStatus.GRADUATING) {
              newTrenches = await get().actions.fetchGraduatingTrenches()
            } else {
              newTrenches = await get().actions.fetchGraduatedTrenches()
            }

            if (newTrenches) {
              set((state) => {
                const currentTrenches = { ...state.trenches }

                Object.keys(currentTrenches).forEach((address) => {
                  const trench = currentTrenches[address]
                  if (trench && trench.curve_status === trenchType) {
                    delete currentTrenches[address]
                  }
                })

                state.trenches = { ...currentTrenches, ...newTrenches }
              })
            }
          } catch (error) {
            console.error(`Error fetching ${trenchType} trenches:`, error)
          } finally {
            set((state) => {
              if (trenchType === CurveStatus.LATEST) {
                state.isLoadingLatest = false
              } else if (trenchType === CurveStatus.GRADUATING) {
                state.isLoadingGraduating = false
              } else {
                state.isLoadingGraduated = false
              }
            })
          }

          setTimeout(() => void get().actions.saveFilters(), 0)
        },
        saveFilters: async () => {
          if (!apiConfig?.authToken) return

          const state = get()

          set((state) => {
            state.isSavingFilters = true
            state.filtersError = null
          })

          try {
            await createOrUpdateUserStorage(
              apiConfig.baseUrl,
              apiConfig.authToken,
              TRENCHES_FILTERS_STORAGE_KEY,
              JSON.stringify(state.filters)
            )

            set((state) => {
              state.isSavingFilters = false
            })
          } catch (error) {
            set((state) => {
              state.isSavingFilters = false
              state.filtersError = error instanceof Error ? error.message : "Failed to save filters"
            })
          }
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
