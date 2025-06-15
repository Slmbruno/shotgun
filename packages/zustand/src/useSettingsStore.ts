import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

interface Actions {
  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void

  setTradingAmount: (amount: number, page: TPageKey) => void
  setTPreset: (preset: TPresetKey) => void
  updateTPreset: (preset: TradingPreset) => void
  setCTActivePreset: (preset: CTPresetKey) => void
  updateCTPreset: (preset: CTPresetKey, buySettings: Settings, sellSettings: Settings) => void
}

export type TradingPreset = {
  antiMEV: boolean
  bribe: number
  slippage: number
  prioFee: number
  autoFee: boolean
  maxFee?: number
}

type Settings = {
  slippage: number
  priorityFee: number
  mevProtection: boolean
}

export enum CTPresetKey {
  CT1 = "CT1",
  CT2 = "CT2",
  CT3 = "CT3",
}

export enum TPresetKey {
  P1 = "P1",
  P2 = "P2",
  P3 = "P3",
}
export enum TPageKey {
  TRENDING = "Trending",
  TRENCHES_NEW = "Trenches New",
  TRENCHES_GRADUATING = "Trenches Graduating",
  TRENCHES_GRADUATED = "Trenches Graduated",
}

export interface SettingsStoreState {
  trading: {
    selectedPreset: TPresetKey
    presets: Record<TPresetKey, TradingPreset>
    amount: Record<TPageKey, number>
  }
  copyTrading: {
    ctActivePreset: CTPresetKey
    ctPresets: Record<CTPresetKey, { buySettings: Settings; sellSettings: Settings }>
  }
  favorites: {
    fr: string[]
    oi: string[]
  }
  actions: Actions
}

const DEFAULT_SWAP_PRESET = {
  antiMEV: false,
  bribe: 0,
  slippage: 0.5,
  prioFee: 0.001,
  autoFee: false,
} as const

const BASE_PRESET = {
  slippage: 20,
  priorityFee: 0.001,
  mevProtection: false,
}

const DEFAULT_PRESET = {
  buySettings: BASE_PRESET,
  sellSettings: BASE_PRESET,
}

const initialState: Omit<SettingsStoreState, "actions"> = {
  trading: {
    selectedPreset: TPresetKey.P1,
    presets: {
      P1: DEFAULT_SWAP_PRESET,
      P2: DEFAULT_SWAP_PRESET,
      P3: DEFAULT_SWAP_PRESET,
    },
    amount: Object.fromEntries(Object.values(TPageKey).map((page) => [page, 0.001])) as Record<
      TPageKey,
      number
    >,
  },
  copyTrading: {
    ctActivePreset: CTPresetKey.CT1,
    ctPresets: {
      CT1: DEFAULT_PRESET,
      CT2: DEFAULT_PRESET,
      CT3: DEFAULT_PRESET,
    },
  },
  favorites: {
    fr: [],
    oi: [],
  },
}

const useSettingsStore = create<SettingsStoreState>()(
  devtools(
    immer((set) => ({
      ...initialState,
      actions: {
        setTradingAmount: (amount: number, page: TPageKey) => {
          set((state) => ({
            ...state,
            trading: {
              ...state.trading,
              amount: { ...state.trading.amount, [page]: amount },
            },
          }))
        },
        setTPreset: (preset: TPresetKey) => {
          set((state) => ({ ...state, trading: { ...state.trading, selectedPreset: preset } }))
        },
        updateTPreset: (preset: TradingPreset) => {
          set((state) => ({
            ...state,
            trading: {
              ...state.trading,
              presets: { ...state.trading.presets, [state.trading.selectedPreset]: preset },
            },
          }))
        },
        setCTActivePreset: (preset: CTPresetKey) => {
          set((state) => ({ ...state, ctActivePreset: preset }))
        },
        updateCTPreset: (preset: CTPresetKey, buySettings: Settings, sellSettings: Settings) => {
          set((state) => ({
            ...state,
            copyTrading: {
              ...state.copyTrading,
              ctPresets: {
                ...state.copyTrading.ctPresets,
                [preset]: { buySettings, sellSettings },
              },
            },
          }))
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
      },
    })),
    {
      name: "shotgun-settings",
      // enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
