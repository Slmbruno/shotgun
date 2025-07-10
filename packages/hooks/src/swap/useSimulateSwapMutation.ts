import { useMutation } from "@tanstack/react-query"

import { ExecutionApiError, handleExecutionApiResponse } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type Response = {
  input_token_address: string
  output_token_address: string
  amount_in: number
  amount_out: number
  max_slippage_decimal: number
}

export type SimulateSwapArgs = {
  wallet_address: string
  from_token: string
  to_token: string
  amountWithDecimals: bigint
  slippage: number
}

const useSimulateSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<Response, ExecutionApiError, SimulateSwapArgs>({
    mutationFn: async (args: SimulateSwapArgs) => {
      const url = new URL(`${baseUrl}/swap/simulate`)

      url.searchParams.set("wallet_address", args.wallet_address)
      url.searchParams.set("from_token", args.from_token)
      url.searchParams.set("to_token", args.to_token)
      url.searchParams.set("amount", args.amountWithDecimals.toString())
      url.searchParams.set("max_slippage_decimal", (args.slippage / 100).toString())

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleExecutionApiResponse(res)
    },
  })
}

export default useSimulateSwapMutation
