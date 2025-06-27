import * as hl from "@nktkas/hyperliquid"
import { create } from "zustand"

type Store = {
  allMids?: hl.AllMids | null
  webData2?: hl.WsWebData2 | null
  activeAssetData?: hl.WsActiveAssetData | null
  actions: {
    setAllMids: (mids: hl.AllMids) => void
    setWebData2: (webData2: hl.WsWebData2) => void
    setActiveAssetData: (activeAssetData: hl.WsActiveAssetData) => void
  }
}

export const useHyperliquidStore = create<Store>()((set) => ({
  allMids: null,
  webData2: null,
  actions: {
    setAllMids: (mids) => {
      set((state) => ({ ...state, allMids: mids }))
    },
    setWebData2: (webData2) => {
      set((state) => ({ ...state, webData2: webData2 }))
    },
    setActiveAssetData: (activeAssetData) => {
      set((state) => ({ ...state, activeAssetData: activeAssetData }))
    },
  },
}))
