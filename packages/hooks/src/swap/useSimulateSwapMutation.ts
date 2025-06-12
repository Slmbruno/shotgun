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

type Params = {
  wallet_address: string
  from_token: string
  to_token: string
  amount: number
  slippage: number
}

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id ?? "")
  const userId = useAccountStore((s) => s.profile?.execution?.user_id ?? "")

  return useMutation<Response, ExecutionApiError, Params>({
    mutationFn: async ({ wallet_address, from_token, to_token, amount, slippage }) => {
      const url = new URL(`${baseUrl}/orgs/${orgId}/users/${userId}/swap/simulate`)

      url.searchParams.set("wallet_address", wallet_address)
      url.searchParams.set("from_token", from_token)
      url.searchParams.set("to_token", to_token)
      url.searchParams.set("amount", amount.toString())
      url.searchParams.set("max_slippage_decimal", (slippage / 100).toString())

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

export default useSwapMutation
