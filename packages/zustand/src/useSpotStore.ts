import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { SPOT_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { Pagination } from "@shotgun/types"
import { Filter, Filters } from "@shotgun/types/filters"
import { SpotFilterKey } from "@shotgun/types/spot"

import { createOrUpdateUserStorage, getUserStorageByKey } from "./userStorageApi"

type Actions = {
  setFilter: (
    filter: SpotFilterKey,
    key: keyof Filter<SpotFilterKey>,
    value: boolean | number | string
  ) => void
  resetFilters: () => void

  setPagination: (pagination: Pagination) => void
  resetPagination: () => void

  initializeSettings: (baseUrl: string, authToken: string | null) => Promise<void>
  saveSettings: () => Promise<void>

  toggleTopTraders: () => void
  toggleKolTraders: () => void
}

export type SpotStoreState = {
  topTraders: boolean
  kolTraders: boolean
  filters: Filters<SpotFilterKey>
  pagination: Pagination[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
  isInitialized: boolean
  actions: Actions
}

const initialState: Omit<
  SpotStoreState,
  "actions" | "isLoading" | "isSaving" | "error" | "isInitialized"
> = {
  topTraders: true,
  kolTraders: true,
  filters: SPOT_FILTERS_DEFAULTS,
  pagination: [[]],
}

const SPOT_STORAGE_KEY = "shotgun-spot"

let apiConfig: { baseUrl: string; authToken: string | null } | null = null

const useSpotStore = create<SpotStoreState>()(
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
            const settings = await getUserStorageByKey(baseUrl, authToken, SPOT_STORAGE_KEY)

            const parsedSettings = JSON.parse(settings.data) as {
              filters?: Partial<typeof initialState.filters>
              topTraders?: boolean
              kolTraders?: boolean
              pagination?: Partial<typeof initialState.pagination>
            }

            set((state) => {
              if (parsedSettings.filters) {
                state.filters = { ...state.filters, ...parsedSettings.filters }
              }
              if (parsedSettings.topTraders) {
                state.topTraders = parsedSettings.topTraders
              }
              if (parsedSettings.kolTraders) {
                state.kolTraders = parsedSettings.kolTraders
              }

              state.isLoading = false
              state.isInitialized = true
            })
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)

            const is404 =
              errorMessage.includes("404") ||
              errorMessage.includes("not found") ||
              errorMessage.includes("Not Found")

            if (is404) {
              // Use defaults silently
              set((state) => {
                state.isLoading = false
                state.error = null
                state.isInitialized = true
              })
            } else {
              set((state) => {
                state.isLoading = false
                state.error = errorMessage
                state.isInitialized = true
              })
            }
          }
        },
        saveSettings: async () => {
          if (!apiConfig?.authToken) return

          const state = get()

          const settingsToSave = {
            filters: state.filters,
            topTraders: state.topTraders,
            kolTraders: state.kolTraders,
          }

          set((state) => {
            state.isSaving = true
            state.error = null
          })

          try {
            await createOrUpdateUserStorage(
              apiConfig.baseUrl,
              apiConfig.authToken,
              SPOT_STORAGE_KEY,
              JSON.stringify(settingsToSave)
            )

            set((state) => {
              state.isSaving = false
            })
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
          set(
            (state) => ({
              ...state,
              filters: initialState.filters,
              topTraders: true,
              kolTraders: true,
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
        toggleTopTraders: () => {
          set((state) => {
            state.topTraders = !state.topTraders
          })
        },
        toggleKolTraders: () => {
          set((state) => {
            state.kolTraders = !state.kolTraders
          })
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
