import { useMutation } from "@tanstack/react-query"

import { useAccountStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs, SwapResponse } from "./utils"

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""

  return useMutation<SwapResponse, Error, SwapArgs>({
    mutationFn: async (args) => {
      return executeSwap(args, {
        baseUrl,
        authToken,
        antiMEV: args.preset.antiMEV,
        bribe: args.preset.bribe,
        slippage: args.preset.slippage,
        prioFee: args.preset.prioFee,
        autoFee: args.preset.autoFee,
        maxFee: args.preset.maxFee,
      })
    },
  })
}

export default useSwapMutation
