import { useMutation } from "@tanstack/react-query"

import { useAccountStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs } from "./utils"

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""

  //TODO: recheck all of this
  return useMutation<unknown, Error, SwapArgs>({
    mutationFn: async (args) => {
      return executeSwap(args, {
        baseUrl,
        authToken,
        antiMEV: args.preset.antiMEV,
        bribe: Number(args.preset.bribe),
        slippage: Number(args.preset.slippage),
        prioFee: Number(args.preset.prioFee),
        autoFee: args.preset.autoFee,
        maxFee: args.preset.maxFee ? Number(args.preset.maxFee) : undefined,
      })
    },
  })
}

export default useSwapMutation
