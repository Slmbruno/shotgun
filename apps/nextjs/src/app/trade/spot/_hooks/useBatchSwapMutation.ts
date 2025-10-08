import { useMutation } from "@tanstack/react-query"

import { executeSwap, SwapResult } from "~/app/swap/_hooks/swapExecution"

import { SwapArgs } from "@shotgun/types/execution"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const useBatchSwapMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<SwapResult[], Error, SwapArgs[]>({
    mutationFn: async (args) => {
      const promises = args.map((arg) =>
        executeSwap(arg, {
          baseUrl: executionApiBaseUrl,
          authToken: authToken ?? "",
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
