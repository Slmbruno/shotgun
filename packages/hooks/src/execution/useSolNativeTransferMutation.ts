import { useMutation } from "@tanstack/react-query"

import { BlockchainRes } from "@shotgun/types/execution"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const SOL_FEE = 0.000005 // 5000 lamports

const useSolNativeTransferMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id) ?? ""
  const userId = useAccountStore((s) => s.profile?.execution?.user_id) ?? ""

  return useMutation<
    { transaction_hash: string; blockchain_res: BlockchainRes },
    ApiError,
    { to_address: string; sol_amount_in: string; wallet_address: string }
  >({
    mutationFn: async ({ to_address, sol_amount_in, wallet_address }) => {
      const url = new URL(
        `${baseUrl}/execution/api/orgs/${orgId}/users/${userId}/protocols/solana/execute/native_transfer?to_address=${to_address}&sol_amount_in=${sol_amount_in}&wallet_address=${wallet_address}`
      )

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

      return handleApiResponse(res)
    },
  })
}

export default useSolNativeTransferMutation
