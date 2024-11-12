import { VisibilityState } from "@tanstack/react-table"
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { FILTER_DEFAULTS, Filters } from "../constants/filters"
import { FilterKey, Pagination } from "../types"
import { CurrencyKeys } from "../types/currencies"

const initialGlobalColumnVisibility: VisibilityState = {
  total_gain: false,
  total_loss: false,
  last_closed_trade: false,
  min_roi: false,
  max_roi: false,
  wins: false,
  losses: false,
  win_loss_ratio: false,
  order_pos_ratio: false,
  pnl_ratio: false,
  profit_factor: false,
  profit_rate: false,
  min_leverage: false,
  max_leverage: false,
  avg_duration: false,
  avg_leverage: false,
  min_duration: false,
  max_duration: false,
  max_drawdown_pnl: false,
}

interface CurrencyInfo {
  id: string | null
  key: CurrencyKeys
  symbol?: string
}

export enum DateFormat {
  EN_GB = "en-GB",
  EN_US = "en-US",
  EN_ZA = "en-ZA",
}

interface Actions {
  formatDate: (format: DateFormat) => void
  setFilters: (filters: Filters) => void
  connect: (newAddress: string) => void
  disconnect: () => void
  resetFilters: () => void

  toggleGlobalColumnVisibility: (option: string) => void

  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void

  resetPagination: () => void
  setPagination: (pagination: Pagination) => void
}

export interface SettingsState {
  wallet: {
    address: string
    balance: number
  } | null
  filters: Filters
  dateFormat: DateFormat
  currency: CurrencyInfo
  globalColumnVisibility: VisibilityState
  favorites: {
    fr: string[]
    oi: string[]
  }
  pagination: Pagination[]
  actions: Actions
}

const initialFiltersState = {
  [FilterKey.FIRST_OPEN_TRADE]: FILTER_DEFAULTS[FilterKey.FIRST_OPEN_TRADE],
  [FilterKey.AVG_VOLUME]: FILTER_DEFAULTS[FilterKey.AVG_VOLUME],
  [FilterKey.TRADE_COUNT]: FILTER_DEFAULTS[FilterKey.TRADE_COUNT],
  [FilterKey.WIN_RATE]: FILTER_DEFAULTS[FilterKey.WIN_RATE],
}

const useSettingsStore = create<SettingsState>()(
  devtools(
    // persist(
    immer((set, get) => ({
      wallet: null,
      filters: initialFiltersState,
      dateFormat: DateFormat.EN_GB,
      currency: {
        id: null,
        key: CurrencyKeys.USD,
        symbol: "$",
      },
      devMode: false,
      globalColumnVisibility: initialGlobalColumnVisibility,
      favorites: {
        fr: [],
        oi: [],
      },
      pagination: [[]],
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
        connect: (newAddress) => {
          set(
            (state) => ({
              ...state,
              wallet: { address: newAddress, balance: 123.12 },
            }),
            false,
            `connect(${newAddress})`
          )
        },
        disconnect: () => {
          set((state) => ({ ...state, wallet: null }), false, `disconnect`)
        },
        resetFilters: () => {
          set((state) => ({ ...state, filters: initialFiltersState }), false, `resetFilters`)
        },
        setFilters: (newFilters) => {
          set({ filters: newFilters }, false, `setFilters (${newFilters})`)
        },
        formatDate: (format) => {
          set({ dateFormat: format }, false, `formatDate (${format})`)
        },
        toggleFRFavorite: (denom: string) => {
          set(
            (state) => ({
              ...state,
              favorites: {
                ...state.favorites,
                fr: state.favorites.fr.includes(denom)
                  ? state.favorites.fr.filter((e) => e !== denom)
                  : [...state.favorites.fr, denom],
              },
            }),
            false,
            `toggleFRFavorite: ${denom}`
          )
        },
        toggleOIFavorite: (denom: string) => {
          set(
            (state) => ({
              ...state,
              favorites: {
                ...state.favorites,
                oi: state.favorites.oi.includes(denom)
                  ? state.favorites.oi.filter((e) => e !== denom)
                  : [...state.favorites.oi, denom],
              },
            }),
            false,
            `toggleOIFavorite: ${denom}`
          )
        },
        toggleGlobalColumnVisibility: (option: string) => {
          const prevVisibilityState = { ...get().globalColumnVisibility }

          const prevOptionState = prevVisibilityState[option]

          let updatedOptions: VisibilityState = {}

          if (prevOptionState === undefined) {
            updatedOptions = { ...prevVisibilityState, [option]: false }
          } else {
            updatedOptions = { ...prevVisibilityState, [option]: !prevOptionState }
          }

          set(
            { globalColumnVisibility: updatedOptions },
            false,
            `toggleGlobalColumnVisibility: ${option}`
          )
        },
      },
    })),
    //   {
    //     name: "settings",
    //     partialize: (state) =>
    //       Object.fromEntries(Object.entries(state).filter(([key]) => !["actions"].includes(key))),
    //   }
    // ),
    {
      name: "Settings",
      enabled: process.env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
