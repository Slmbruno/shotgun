import { useMutation } from "@tanstack/react-query"

import { ExecutionApiError } from "@shotgun/utils/api"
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

  return useMutation<
    Response | { error: string; error_type: string },
    ExecutionApiError,
    SimulateSwapArgs
  >({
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

      if (!res.ok) {
        const error = (await res.json()) as { error: string; error_type: string }

        console.log("error", error)

        return {
          error: error.error,
          error_type: error.error_type,
        }
      }

      return res.json() as Promise<Response>
    },
  })
}

export default useSimulateSwapMutation
