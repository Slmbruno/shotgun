import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

interface Actions {
  setCtActivePreset: (preset: CTPreset) => void
  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
  setActivePreset: (preset: "preset1" | "preset2" | "preset3") => void
  setSwapPreset: (preset: SwapPreset) => void
}

type SwapPreset = {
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

type CTPreset = "CT1" | "CT2" | "CT3"

export interface SettingsStoreState {
  swap: {
    selectedPreset: "preset1"
    presets: {
      preset1: SwapPreset
      preset2: SwapPreset
      preset3: SwapPreset
    }
  }
  favorites: {
    fr: string[]
    oi: string[]
  }
  ctActivePreset: CTPreset
  ctPresets: Record<
    CTPreset,
    {
      buySettings: Settings
      sellSettings: Settings
    }
  >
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
  swap: {
    selectedPreset: "preset1",
    presets: {
      preset1: DEFAULT_SWAP_PRESET,
      preset2: DEFAULT_SWAP_PRESET,
      preset3: DEFAULT_SWAP_PRESET,
    },
  },
  ctActivePreset: "CT1",
  ctPresets: {
    CT1: DEFAULT_PRESET,
    CT2: DEFAULT_PRESET,
    CT3: DEFAULT_PRESET,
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
        setActivePreset: (preset: "preset1" | "preset2" | "preset3") => {
          set((state) => ({ ...state, swap: { ...state.swap, selectedPreset: preset } }))
        },
        setSwapPreset: (preset: SwapPreset) => {
          set((state) => ({
            ...state,
            swap: {
              ...state.swap,
              presets: { ...state.swap.presets, [state.swap.selectedPreset]: preset },
            },
          }))
        },
        setCtActivePreset: (preset: CTPreset) => {
          set((state) => ({ ...state, ctActivePreset: preset }))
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
