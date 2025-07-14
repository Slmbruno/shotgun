import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { Pagination, Tier } from "@shotgun/types"
import { Filter, Filters } from "@shotgun/types/filters"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { PerpsFilterKey } from "../../types/src/perps"
import { createOrUpdateUserStorage, getUserStorageByKey } from "./userStorageApi"

type Actions = {
  setFilter: (
    filter: PerpsFilterKey,
    key: keyof Filter<PerpsFilterKey>,
    value: boolean | number | string
  ) => void
  resetFilters: () => void

  setPagination: (pagination: Pagination) => void
  resetPagination: () => void

  toggleOpenOrders: () => void
  setTier: (tier: Tier) => void
  setProtocols: (protocols: PerpsProtocolKeys[]) => void

  initializeSettings: (baseUrl: string, authToken: string | null) => Promise<void>
  saveSettings: () => Promise<void>
}

export type PerpsStoreState = {
  openOrders: boolean
  tier: Tier
  protocols: PerpsProtocolKeys[]
  filters: Filters<PerpsFilterKey>
  pagination: Pagination[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
  isInitialized: boolean
  actions: Actions
}

const initialState: Omit<
  PerpsStoreState,
  "actions" | "isLoading" | "isSaving" | "error" | "isInitialized"
> = {
  openOrders: false,
  tier: Tier.ALL_TIME,
  protocols: [
    PerpsProtocolKeys.GMX_V2,
    PerpsProtocolKeys.KWENTA,
    PerpsProtocolKeys.HYPERLIQUID,
    PerpsProtocolKeys.DYDX,
  ],
  filters: PERPS_FILTERS_DEFAULTS,
  pagination: [[]],
}

const PERPS_STORAGE_KEY = "shotgun-perps"

let apiConfig: { baseUrl: string; authToken: string | null } | null = null

const usePerpsStore = create<PerpsStoreState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      isLoading: false,
      isSaving: false,
      error: null,
      isInitialized: false,
      actions: {
        initializeSettings: async (baseUrl, authToken) => {
          if (!authToken) return

          apiConfig = { baseUrl, authToken }

          set((state) => {
            state.isLoading = true
            state.error = null
          })

          try {
            const settings = await getUserStorageByKey(baseUrl, authToken, PERPS_STORAGE_KEY)

            const parsedSettings = JSON.parse(settings.data) as {
              filters?: Partial<typeof initialState.filters>
              openOrders?: boolean
              tier?: Tier
              protocols?: PerpsProtocolKeys[]
            }

            set(
              (state) => {
                if (parsedSettings.filters) {
                  state.filters = { ...state.filters, ...parsedSettings.filters }
                }

                if (parsedSettings.openOrders) {
                  state.openOrders = parsedSettings.openOrders
                }

                if (parsedSettings.tier) {
                  state.tier = parsedSettings.tier
                }

                if (parsedSettings.protocols) {
                  state.protocols = parsedSettings.protocols
                }

                state.isLoading = false
                state.isInitialized = true
              },
              false,
              `initializeSettings`
            )
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)
            const is404 =
              errorMessage.includes("404") ||
              errorMessage.includes("not found") ||
              errorMessage.includes("Not Found")

            if (is404) {
              // Use defaults silently
              set(
                (state) => {
                  state.isLoading = false
                  state.error = null
                  state.isInitialized = true
                },
                false,
                `initializeSettings-404`
              )
            } else {
              set(
                (state) => {
                  state.isLoading = false
                  state.error = errorMessage
                  state.isInitialized = true
                },
                false,
                `initializeSettings-error`
              )
            }
          }
        },
        saveSettings: async () => {
          if (!apiConfig?.authToken) return

          const state = get()

          const settingsToSave = {
            filters: state.filters,
            openOrders: state.openOrders,
            tier: state.tier,
            protocols: state.protocols,
          }

          // set((state) => {
          //   state.isSaving = true
          //   state.error = null
          // })

          try {
            await createOrUpdateUserStorage(
              apiConfig.baseUrl,
              apiConfig.authToken,
              PERPS_STORAGE_KEY,
              JSON.stringify(settingsToSave)
            )

            // set((state) => {
            //   state.isSaving = false
            // })
          } catch (error) {
            set((state) => {
              state.isSaving = false
              state.error = error instanceof Error ? error.message : "Failed to save settings"
            })
          }
        },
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
          console.log("resetFilters", initialState.filters)
          set(
            (state) => ({
              ...state,
              filters: initialState.filters,
              openOrders: false,
              tier: Tier.ALL_TIME,
              protocols: initialState.protocols,
            }),
            false,
            `resetFilters`
          )
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setFilter: (filter, key, value) => {
          set(
            (state) => ({
              ...state,
              filters: {
                ...state.filters,
                [filter]: {
                  ...state.filters[filter],
                  [key]: value,
                },
              },
            }),
            false,
            `setFilter(${filter})`
          )
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        toggleOpenOrders: () => {
          set({ openOrders: !get().openOrders }, false, `toggleOpenOrders`)
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTier: (tier) => {
          set({ tier }, false, `setTier`)
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setProtocols: (protocols) => {
          set({ protocols }, false, `setProtocols`)
          setTimeout(() => void get().actions.saveSettings(), 0)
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
