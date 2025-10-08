import { useMutation } from "@tanstack/react-query"

import { BlockchainRes, ExecutionSettings } from "@shotgun/types/execution"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const executionSettings: ExecutionSettings = {
  use_jito: false,
  prio_fee: {
    auto_fee: false,
    fee: BigInt(5_000),
    max_fee: null,
  },
  bribe: {
    auto_fee: false,
    fee: BigInt(0),
    max_fee: null,
  },
}

type Res = {
  transaction_hash: string
  blockchain_res: BlockchainRes | null
}

const useSolNativeTransferMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<
    Res,
    ApiError,
    { to_address: string; sol_amount_in: string; wallet_address: string }
  >({
    mutationFn: async ({ to_address, sol_amount_in, wallet_address }) => {
      const url = new URL(`${baseUrl}/users/me/protocols/solana/execute/native_transfer`)

      url.searchParams.set("to_address", to_address)
      url.searchParams.set(
        "sol_amount_in",
        BigInt(Math.floor(Number(sol_amount_in) * 10 ** 9)).toString()
      )
      url.searchParams.set("wallet_address", wallet_address)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(executionSettings),
      })

      return handleApiResponse<Res>(res)
    },
  })
}

export default useSolNativeTransferMutation
