import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { TradingPresetSettings } from "@shotgun/types/execution"
import { CurveStatus } from "@shotgun/types/trending"

import { createOrUpdateUserStorage, getUserStorageByKey } from "./userStorageApi"

interface Actions {
  setCompactMode: (value: boolean) => void
  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
  setTradingAmount: (amount: string, page: TPageKey) => void
  setTPreset: (key: TPresetKey) => void
  updateTPreset: (key: TPresetKey, preset: TradingPreset) => void
  setTrenchPreset: (trench: CurveStatus, preset: TPresetKey) => void
  setCTActivePreset: (key: CTPresetKey) => void
  updateCTPreset: (key: CTPresetKey, preset: TradingPreset) => void
  updateSwapPreset: (preset: TradingPresetSettings) => void
  updateInstantTradingAmounts: (amounts: InstantTradingAmounts) => void
  initializeSettings: (baseUrl: string, authToken: string | null) => Promise<void>
  saveSettings: () => Promise<void>
  toggleLowHoldings: () => void
  setShowTradesPanel: (value: boolean) => void
  setShowInstantTradingPanel: (value: boolean) => void
  setIsMarketCap: (value: boolean) => void
  setTradeMode: (mode: "fixed" | "percent") => void
  setShowPnLTracker: (value: boolean) => void
  setShowWalletTracker: (value: boolean) => void
  setWalletTrackerLayoutMode: (mode: "draggable" | "left" | "right") => void
  setShowTrenches: (value: boolean) => void
  setTrenchesLayoutMode: (mode: "draggable" | "left" | "right") => void
  setShowTopMovers: (value: boolean) => void
  setTopMoversLayoutMode: (mode: "draggable" | "left" | "right") => void
}

export type TradingPreset = {
  buy: TradingPresetSettings
  sell: TradingPresetSettings
}

export type InstantTradingAmounts = {
  buyAmounts: string[]
  sellAmounts: string[]
  sellPercentages: string[]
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
  TOP_MOVER_SMALL = "Top Mover Small",
  TOP_MOVER_MEDIUM = "Top Mover Medium",
  TOP_MOVER_LARGE = "Top Mover Large",
  SPOT_ADDRESS = "Spot Address",
  WALLET_TRACKER = "Wallet Tracker",
}

export interface SettingsStoreState {
  hideLowHoldings: boolean
  tradesPanel: boolean
  showInstantTradingPanel: boolean
  isMarketCap: boolean
  tradeMode: "fixed" | "percent"
  trading: {
    selectedPreset: TPresetKey
    trenchPreset: Record<CurveStatus, TPresetKey>
    presets: Record<TPresetKey, TradingPreset>
    amount: Record<TPageKey, string>
    compactMode: boolean
  }
  instantTrading: InstantTradingAmounts
  swap: TradingPresetSettings
  copyTrading: {
    ctActivePreset: CTPresetKey
    ctPresets: Record<CTPresetKey, TradingPreset>
  }
  favorites: {
    fr: string[]
    oi: string[]
  }
  isLoading: boolean
  isSaving: boolean
  error: string | null
  isInitialized: boolean
  actions: Actions
  pnlTracker: boolean
  trenches: boolean
  topMovers: boolean
  walletTracker: boolean
  walletTrackerLayoutMode: "draggable" | "left" | "right"
  trenchesLayoutMode: "draggable" | "left" | "right"
  topMoversLayoutMode: "draggable" | "left" | "right"
}

export const DEFAULT_PRESET: TradingPresetSettings = {
  antiMEV: false,
  slippage: "20",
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

const DEFAULT_INSTANT_TRADING_AMOUNTS: InstantTradingAmounts = {
  buyAmounts: ["0.001", "0.1", "0.2", "0.5", "1", "2", "5", "10"],
  sellAmounts: ["0.001", "0.1", "0.2", "0.5", "1", "2", "5", "10"],
  sellPercentages: ["1", "2", "5", "10", "25", "50", "75", "100"],
}

const initialState: Omit<
  SettingsStoreState,
  "actions" | "isLoading" | "isSaving" | "error" | "isInitialized"
> = {
  hideLowHoldings: false,
  tradesPanel: true,
  pnlTracker: false,
  walletTracker: false,
  trenches: false,
  topMovers: false,
  walletTrackerLayoutMode: "draggable",
  trenchesLayoutMode: "draggable",
  topMoversLayoutMode: "draggable",
  showInstantTradingPanel: false,
  isMarketCap: true,
  tradeMode: "percent",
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
    compactMode: true,
  },
  instantTrading: DEFAULT_INSTANT_TRADING_AMOUNTS,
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

const SETTINGS_STORAGE_KEY = "shotgun-settings"

let apiConfig: { baseUrl: string; authToken: string | null } | null = null

const useSettingsStore = create<SettingsStoreState>()(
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
            const settings = await getUserStorageByKey(baseUrl, authToken, SETTINGS_STORAGE_KEY)

            const parsedSettings = JSON.parse(settings.data) as {
              trading?: Partial<typeof initialState.trading>
              instantTrading?: Partial<InstantTradingAmounts>
              swap?: Partial<TradingPresetSettings>
              copyTrading?: Partial<typeof initialState.copyTrading>
              favorites?: Partial<typeof initialState.favorites>
              isMarketCap?: boolean
              showInstantTradingPanel?: boolean
              tradeMode?: "fixed" | "percent"
              pnlTracker?: boolean
              walletTracker?: boolean
              trenches?: boolean
              topMovers?: boolean
              walletTrackerLayoutMode?: "draggable" | "left" | "right"
              trenchesLayoutMode?: "draggable" | "left" | "right"
              topMoversLayoutMode?: "draggable" | "left" | "right"
            }

            console.log("parsedSettings", parsedSettings)

            set((state) => {
              if (parsedSettings.trading) {
                console.log(
                  Object.values(TPageKey).forEach((key) => {
                    if (!(key in state.trading.amount)) {
                      state.trading.amount[key] = "0.2"
                    }
                  })
                )
                state.trading = { ...state.trading, ...parsedSettings.trading }
                Object.values(TPageKey).forEach((key) => {
                  if (!(key in state.trading.amount)) {
                    state.trading.amount[key] = "0.2"
                  }
                })
              }
              if (parsedSettings.instantTrading) {
                state.instantTrading = { ...state.instantTrading, ...parsedSettings.instantTrading }
              }
              if (parsedSettings.swap) {
                state.swap = { ...state.swap, ...parsedSettings.swap }
              }
              if (parsedSettings.copyTrading) {
                state.copyTrading = { ...state.copyTrading, ...parsedSettings.copyTrading }
              }
              if (parsedSettings.favorites) {
                state.favorites = { ...state.favorites, ...parsedSettings.favorites }
              }
              if (typeof parsedSettings.isMarketCap === "boolean") {
                state.isMarketCap = parsedSettings.isMarketCap
              }
              if (typeof parsedSettings.showInstantTradingPanel === "boolean") {
                state.showInstantTradingPanel = parsedSettings.showInstantTradingPanel
              }
              if (parsedSettings.tradeMode) {
                state.tradeMode = parsedSettings.tradeMode
              }
              if (typeof parsedSettings.pnlTracker === "boolean") {
                state.pnlTracker = parsedSettings.pnlTracker
              }
              if (typeof parsedSettings.walletTracker === "boolean") {
                state.walletTracker = parsedSettings.walletTracker
              }
              if (typeof parsedSettings.trenches === "boolean") {
                state.trenches = parsedSettings.trenches
              }
              if (typeof parsedSettings.topMovers === "boolean") {
                state.topMovers = parsedSettings.topMovers
              }
              if (parsedSettings.walletTrackerLayoutMode) {
                state.walletTrackerLayoutMode = parsedSettings.walletTrackerLayoutMode
              }
              if (parsedSettings.trenchesLayoutMode) {
                state.trenchesLayoutMode = parsedSettings.trenchesLayoutMode
              }
              if (parsedSettings.topMoversLayoutMode) {
                state.topMoversLayoutMode = parsedSettings.topMoversLayoutMode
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
            trading: state.trading,
            instantTrading: state.instantTrading,
            swap: state.swap,
            copyTrading: state.copyTrading,
            favorites: state.favorites,
            isMarketCap: state.isMarketCap,
            showInstantTradingPanel: state.showInstantTradingPanel,
            tradeMode: state.tradeMode,
            pnlTracker: state.pnlTracker,
            walletTracker: state.walletTracker,
            trenches: state.trenches,
            topMovers: state.topMovers,
            walletTrackerLayoutMode: state.walletTrackerLayoutMode,
            trenchesLayoutMode: state.trenchesLayoutMode,
            topMoversLayoutMode: state.topMoversLayoutMode,
          }

          set((state) => {
            state.isSaving = true
            state.error = null
          })

          try {
            await createOrUpdateUserStorage(
              apiConfig.baseUrl,
              apiConfig.authToken,
              SETTINGS_STORAGE_KEY,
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
        setCompactMode: (value: boolean) => {
          set((state) => {
            state.trading.compactMode = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        toggleLowHoldings: () => {
          set(
            (state) => {
              state.hideLowHoldings = !state.hideLowHoldings
            },
            false,
            "toggleLowHoldings"
          )
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTrenchPreset: (trench: CurveStatus, preset: TPresetKey) => {
          set((state) => {
            state.trading.trenchPreset[trench] = preset
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTradingAmount: (amount, page) => {
          set((state) => {
            state.trading.amount[page] = amount
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTPreset: (preset: TPresetKey) => {
          set((state) => {
            state.trading.selectedPreset = preset
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        updateTPreset: (key, preset) => {
          set((state) => {
            state.trading.presets[key] = {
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
            }
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setCTActivePreset: (preset) => {
          set((state) => {
            state.copyTrading.ctActivePreset = preset
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        updateCTPreset: (key, preset) => {
          set((state) => {
            state.copyTrading.ctPresets[key] = {
              buy: preset.buy,
              sell: preset.sell,
            }
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },

        toggleFRFavorite: (denom: string) => {
          set((state) => {
            const index = state.favorites.fr.indexOf(denom)

            if (index >= 0) {
              state.favorites.fr.splice(index, 1)
            } else {
              state.favorites.fr.push(denom)
            }
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        toggleOIFavorite: (denom: string) => {
          set((state) => {
            const index = state.favorites.oi.indexOf(denom)
            if (index >= 0) {
              state.favorites.oi.splice(index, 1)
            } else {
              state.favorites.oi.push(denom)
            }
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        updateSwapPreset: (preset: TradingPresetSettings) => {
          set((state) => {
            state.swap = preset
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowTradesPanel: (value: boolean) => {
          set((state) => {
            state.tradesPanel = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowInstantTradingPanel: (value: boolean) => {
          set((state) => {
            state.showInstantTradingPanel = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setIsMarketCap: (value: boolean) => {
          set((state) => {
            state.isMarketCap = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTradeMode: (mode: "fixed" | "percent") => {
          set((state) => {
            state.tradeMode = mode
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        updateInstantTradingAmounts: (amounts: InstantTradingAmounts) => {
          set((state) => {
            state.instantTrading = amounts
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowPnLTracker: (value: boolean) => {
          set((state) => {
            state.pnlTracker = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowWalletTracker: (value: boolean) => {
          set((state) => {
            state.walletTracker = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowTrenches: (value: boolean) => {
          set((state) => {
            state.trenches = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setShowTopMovers: (value: boolean) => {
          set((state) => {
            state.topMovers = value
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setWalletTrackerLayoutMode: (mode: "draggable" | "left" | "right") => {
          set((state) => {
            state.walletTrackerLayoutMode = mode
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTrenchesLayoutMode: (mode: "draggable" | "left" | "right") => {
          set((state) => {
            state.trenchesLayoutMode = mode
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
        setTopMoversLayoutMode: (mode: "draggable" | "left" | "right") => {
          set((state) => {
            state.topMoversLayoutMode = mode
          })
          setTimeout(() => void get().actions.saveSettings(), 0)
        },
      },
    })),
    {
      name: "Settings Store",
      enabled: process.env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
