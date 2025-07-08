import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { CurveStatus } from "@shotgun/types/trending"

interface Actions {
  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
  setTradingAmount: (amount: string, page: TPageKey) => void
  setTPreset: (key: TPresetKey) => void
  updateTPreset: (key: TPresetKey, preset: TradingPreset) => void
  setTrenchPreset: (trench: CurveStatus, preset: TPresetKey) => void
  setCTActivePreset: (key: CTPresetKey) => void
  updateCTPreset: (key: CTPresetKey, preset: TradingPresetSettings) => void
  updateSwapPreset: (preset: TradingPresetSettings) => void
}

export type TradingPreset = {
  buy: TradingPresetSettings
  sell: TradingPresetSettings
}

export type TradingPresetSettings = {
  antiMEV: boolean
  slippage: string
  prioFee: string
  bribe: string
  autoFee: boolean
  maxFee: string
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
  SPOT_ADDRESS = "Spot Address",
}

export interface SettingsStoreState {
  trading: {
    selectedPreset: TPresetKey
    trenchPreset: Record<CurveStatus, TPresetKey>
    presets: Record<TPresetKey, TradingPreset>
    amount: Record<TPageKey, string>
  }
  swap: TradingPresetSettings
  copyTrading: {
    ctActivePreset: CTPresetKey
    ctPresets: Record<CTPresetKey, TradingPreset>
  }
  favorites: {
    fr: string[]
    oi: string[]
  }
  actions: Actions
}

export const DEFAULT_PRESET: TradingPresetSettings = {
  antiMEV: false,
  slippage: "10",
  prioFee: "0.001",
  bribe: "0.001",
  autoFee: false,
  maxFee: "0.1",
}

const initialPresetsState: Record<TPresetKey, TradingPreset> = {
  P1: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
  P2: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
  P3: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
}

const initialCopyTradingState: Record<CTPresetKey, TradingPreset> = {
  CT1: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
  CT2: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
  CT3: { buy: DEFAULT_PRESET, sell: DEFAULT_PRESET },
}

const initialState: Omit<SettingsStoreState, "actions"> = {
  trading: {
    selectedPreset: TPresetKey.P1,
    trenchPreset: {
      [CurveStatus.LATEST]: TPresetKey.P1,
      [CurveStatus.GRADUATING]: TPresetKey.P1,
      [CurveStatus.GRADUATED]: TPresetKey.P1,
    },
    presets: initialPresetsState,
    amount: Object.fromEntries(Object.values(TPageKey).map((page) => [page, "0.2"])) as Record<
      TPageKey,
      string
    >,
  },
  copyTrading: {
    ctActivePreset: CTPresetKey.CT1,
    ctPresets: initialCopyTradingState,
  },
  favorites: {
    fr: [],
    oi: [],
  },
  swap: DEFAULT_PRESET,
}

const useSettingsStore = create<SettingsStoreState>()(
  devtools(
    persist(
      immer((set) => ({
        ...initialState,
        actions: {
          setTrenchPreset: (trench: CurveStatus, preset: TPresetKey) => {
            set((state) => ({
              ...state,
              trading: {
                ...state.trading,
                trenchPreset: { ...state.trading.trenchPreset, [trench]: preset },
              },
            }))
          },
          setTradingAmount: (amount, page) => {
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
          updateTPreset: (key, preset) => {
            set((state) => ({
              ...state,
              trading: {
                ...state.trading,
                presets: {
                  ...state.trading.presets,
                  [key]: {
                    buy: {
                      antiMEV: preset.buy.antiMEV,
                      autoFee: preset.buy.autoFee,
                      prioFee: preset.buy.prioFee || DEFAULT_PRESET.prioFee,
                      bribe: preset.buy.bribe || DEFAULT_PRESET.bribe,
                      slippage: preset.buy.slippage || DEFAULT_PRESET.slippage,
                      maxFee: preset.buy.maxFee || DEFAULT_PRESET.maxFee,
                    },
                    sell: {
                      antiMEV: preset.sell.antiMEV,
                      autoFee: preset.sell.autoFee,
                      prioFee: preset.sell.prioFee || DEFAULT_PRESET.prioFee,
                      bribe: preset.sell.bribe || DEFAULT_PRESET.bribe,
                      slippage: preset.sell.slippage || DEFAULT_PRESET.slippage,
                      maxFee: preset.sell.maxFee || DEFAULT_PRESET.maxFee,
                    },
                  },
                },
              },
            }))
          },
          setCTActivePreset: (preset: CTPresetKey) => {
            set((state) => ({ ...state, ctActivePreset: preset }))
          },
          updateCTPreset: (key, preset) => {
            set((state) => ({
              ...state,
              copyTrading: {
                ...state.copyTrading,
                ctPresets: { ...state.copyTrading.ctPresets, [key]: preset },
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
          updateSwapPreset: (preset: TradingPresetSettings) => {
            set((state) => ({ ...state, swap: preset }))
          },
        },
      })),
      {
        name: "persist: shotgun-settings",
        partialize: (state) =>
          Object.fromEntries(Object.entries(state).filter(([key]) => !["actions"].includes(key))),
      }
    ),
    {
      name: "Settings Store",
      enabled: process.env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
