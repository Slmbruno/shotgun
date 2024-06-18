import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { devtools, persist } from 'zustand/middleware'
import { VisibilityState } from '@tanstack/react-table'

import { CurrencyKeys } from '../types/currencies'

const initialGlobalColumnVisibility = {
  total_gain: false,
  total_loss: false,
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
  min_duration: false,
  max_duration: false,
  max_drawdown_pnl: false,
}

const initialTraderColumnVisibility = {
  pnl: true,
  total_gain: true,
  total_loss: true,
  avg_volume: true,
  roi: true,
  min_roi: true,
  max_roi: true,
  trade_count: true,
  wins: true,
  losses: true,
  win_rate: true,
  profit_rate: true,
  win_loss_ratio: true,
  order_pos_ratio: true,
  pnl_ratio: true,
  profit_factor: true,
  avg_leverage: true,
  min_leverage: true,
  max_leverage: true,
  avg_duration: true,
  min_duration: true,
  max_duration: true,
  max_drawdown: true,
  max_drawdown_pnl: true,
}

interface CurrencyInfo {
  id: string | null
  key: CurrencyKeys
  symbol?: string
}

export enum DateFormat {
  EN_GB = 'en-GB',
  EN_US = 'en-US',
  EN_ZA = 'en-ZA',
}

interface Actions {
  toggleDevMode: () => void
  formatDate: (format: DateFormat) => void
  updateCurrency: (currency: CurrencyInfo) => void
  toggleGlobalColumnVisibility: (option: string) => void
  toggleTraderColumnVisibility: (option: string) => void
}

export interface SettingsState {
  dateFormat: DateFormat
  currency: CurrencyInfo
  devMode: boolean
  globalColumnVisibility: VisibilityState
  traderColumnVisibility: VisibilityState
  actions: Actions
}

const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      immer((set, get) => ({
        dateFormat: DateFormat.EN_GB,
        currency: {
          id: null,
          key: CurrencyKeys.USD,
          symbol: '$',
        },
        devMode: false,
        globalColumnVisibility: initialGlobalColumnVisibility,
        traderColumnVisibility: initialTraderColumnVisibility,
        actions: {
          toggleDevMode: () => {
            set({ devMode: !get().devMode }, false, 'toggleDevMode')
          },
          formatDate: (format: DateFormat) => {
            set({ dateFormat: format }, false, `formatDate (${format})`)
          },
          updateCurrency: (newCurrency) => {
            if (!newCurrency) return

            set({ currency: newCurrency }, false, `updateCurrency(${newCurrency})`)
          },
          toggleTraderColumnVisibility: (option: string) => {
            const prevVisibilityState = { ...get().traderColumnVisibility }

            const prevOptionState = prevVisibilityState[option]

            let updatedOptions: VisibilityState = {}

            if (prevOptionState === undefined) {
              updatedOptions = { ...prevVisibilityState, [option]: false }
            } else {
              updatedOptions = { ...prevVisibilityState, [option]: !prevOptionState }
            }

            set(
              { traderColumnVisibility: updatedOptions },
              false,
              `toggleTraderColumnVisibility: ${option}`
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
      {
        name: 'settings',
        partialize: (state) =>
          Object.fromEntries(Object.entries(state).filter(([key]) => !['actions'].includes(key))),
      }
    ),
    {
      name: 'Settings',
      enabled: process.env.NODE_ENV === 'development',
      trace: true,
    }
  )
)

export default useSettingsStore
