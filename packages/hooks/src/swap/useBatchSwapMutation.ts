import { useMutation } from "@tanstack/react-query"

import { useAccountStore } from "@shotgun/zustand"

import { executeSwap, SwapArgs } from "./utils"

const useBatchSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""

  //TODO: recheck all of this
  return useMutation<unknown, Error, SwapArgs[]>({
    mutationFn: async (args) => {
      const promises = args.map((arg) =>
        executeSwap(arg, {
          baseUrl,
          authToken,
          antiMEV: arg.preset.antiMEV,
          bribe: Number(arg.preset.bribe),
          slippage: Number(arg.preset.slippage),
          prioFee: Number(arg.preset.prioFee),
          autoFee: arg.preset.autoFee,
          maxFee: arg.preset.maxFee ? Number(arg.preset.maxFee) : undefined,
        })
      )

      return Promise.all(promises)
    },
  })
}

export default useBatchSwapMutation
