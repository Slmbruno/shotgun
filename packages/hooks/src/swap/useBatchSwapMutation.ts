import { useMutation } from "@tanstack/react-query"

import { useAccountStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs, SwapResponse } from "./utils"

const useBatchSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""

  return useMutation<SwapResponse[], Error, SwapArgs[]>({
    mutationFn: async (args) => {
      const promises = args.map((arg) =>
        executeSwap(arg, {
          baseUrl,
          authToken,
          antiMEV: arg.preset.antiMEV,
          bribe: arg.preset.bribe,
          slippage: arg.preset.slippage,
          prioFee: arg.preset.prioFee,
          autoFee: arg.preset.autoFee,
          maxFee: arg.preset.maxFee,
        })
      )

      return Promise.all(promises)
    },
  })
}

export default useBatchSwapMutation
