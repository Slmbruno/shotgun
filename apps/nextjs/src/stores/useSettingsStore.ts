import { VisibilityState } from "@tanstack/react-table"
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { env } from "~/env"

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

interface Actions {
  toggleGlobalColumnVisibility: (option: string) => void

  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
}

export interface SettingsState {
  globalColumnVisibility: VisibilityState
  favorites: {
    fr: string[]
    oi: string[]
  }
  actions: Actions
}

const useSettingsStore = create<SettingsState>()(
  devtools(
    immer((set, get) => ({
      globalColumnVisibility: initialGlobalColumnVisibility,
      favorites: {
        fr: [],
        oi: [],
      },
      actions: {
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
    {
      name: "Settings",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
