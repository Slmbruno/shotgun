import { useMutation } from "@tanstack/react-query"

import { BlockchainRes } from "@shotgun/types/execution"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<
    {
      transaction_hash: string
      blockchain_res: BlockchainRes
    },
    ApiError,
    {
      wallet_address: string
      from_token: string
      to_token: string
      amount: number
      slippage: number
    }
  >({
    mutationFn: async ({ wallet_address, from_token, to_token, amount, slippage }) => {
      const url = new URL(`${baseUrl}/execution/api/protocols/jupiter/simulate/swap`)

      url.searchParams.set("wallet_address", wallet_address)
      url.searchParams.set("input_token_address", from_token)
      url.searchParams.set("output_token_address", to_token)
      url.searchParams.set("input_token_amount", amount.toString())
      url.searchParams.set("max_slippage_decimal", (slippage / 100).toString())

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useSwapMutation
