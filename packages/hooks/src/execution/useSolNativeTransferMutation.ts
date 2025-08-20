import { useMutation } from "@tanstack/react-query"

import { BlockchainRes } from "@shotgun/types/execution"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const SOL_FEE = 0.000005 // 5000 lamports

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
        body: JSON.stringify({
          gas_price: SOL_FEE * 10 ** 9,
          gas_limit: 0,
          use_jito: false,
          jito_bribe: 0,
          bloxroute_bribe: 0,
          use_bloxroute: false,
          use_tpu_client: false,
        }),
      })

      return handleApiResponse<Res>(res)
    },
  })
}

export default useSolNativeTransferMutation
