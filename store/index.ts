import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { VisibilityState } from '@tanstack/react-table'
import { devtools, persist } from 'zustand/middleware'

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

interface Actions {
  toggleGlobalColumnVisibility: (option: string) => void
  toggleTraderColumnVisibility: (option: string) => void
}

interface State {
  globalColumnVisibility: VisibilityState
  traderColumnVisibility: VisibilityState
  actions: Actions
}

const useTradersExplorerStore = create<State>()(
  devtools(
    persist(
      immer((set, get) => ({
        globalColumnVisibility: initialGlobalColumnVisibility,
        traderColumnVisibility: initialTraderColumnVisibility,
        actions: {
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
      trace: true,
      enabled: process.env.NODE_ENV === 'development',
    }
  )
)

export default useTradersExplorerStore
