import { useMutation } from "@tanstack/react-query"

import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs, SwapResponse } from "./utils"

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)

  return useMutation<SwapResponse, Error, Omit<SwapArgs, "slippage">>({
    mutationFn: async (args) => {
      const { antiMEV, bribe, slippage, prioFee, autoFee, maxFee } = presets[selectedPreset]

      return executeSwap(
        { ...args, slippage },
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
    },
  })
}

export default useSwapMutation
