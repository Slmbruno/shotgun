import { useMutation } from "@tanstack/react-query"

import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs, SwapResponse } from "./utils"

const useBatchSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)

  return useMutation<SwapResponse[], Error, Omit<SwapArgs, "slippage">[]>({
    mutationFn: async (args) => {
      const { antiMEV, bribe, slippage, prioFee, autoFee, maxFee } = presets[selectedPreset]

      const promises = args.map((arg) =>
        executeSwap(
          { ...arg, slippage },
          {
            baseUrl,
            authToken,
            antiMEV,
            bribe,
            slippage,
            prioFee,
            autoFee,
            maxFee,
          }
        )
      )

      return Promise.all(promises)
    },
  })
}

export default useBatchSwapMutation
