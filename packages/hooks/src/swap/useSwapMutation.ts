import { useMutation } from "@tanstack/react-query"

import { BlockchainRes } from "@shotgun/types/execution"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

const useSwapMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id) ?? ""
  const userId = useAccountStore((s) => s.profile?.execution?.user_id) ?? ""

  const selectedPreset = useSettingsStore((s) => s.swap.selectedPreset)
  const presets = useSettingsStore((s) => s.swap.presets)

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
    }
  >({
    mutationFn: async ({ wallet_address, from_token, to_token, amount }) => {
      const url = new URL(`${baseUrl}/orgs/${orgId}/users/${userId}/swap/single`)

      const { antiMEV, bribe, slippage, prioFee, autoFee, maxFee } = presets[selectedPreset]

      url.searchParams.set("wallet_address", wallet_address)
      url.searchParams.set("from_token", from_token)
      url.searchParams.set("to_token", to_token)
      url.searchParams.set("amount", amount.toString())
      url.searchParams.set("max_slippage_decimal", (slippage / 100).toString())

      const isbloxroute = bribe >= 0.001 && !antiMEV

      let computedPrioFee = prioFee * 10 ** 9

      if (autoFee) {
        const res = await fetch(`${baseUrl}/transactions/recommended_fee`, {
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        })

        const data = (await res.json()) as { recommended_medium_fee: number }
        const recommendedFee = data.recommended_medium_fee
        const maxFeeConverted = maxFee ? maxFee * 10 ** 9 : undefined
        if (!maxFeeConverted || recommendedFee < maxFeeConverted) {
          computedPrioFee = recommendedFee
        } else {
          computedPrioFee = maxFeeConverted
        }
      }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          gas_price: computedPrioFee,
          gas_limit: 0,
          // blockhash: "string",
          use_jito: antiMEV,
          jito_bribe: bribe * 10 ** 9,
          use_bloxroute: isbloxroute,
          bloxroute_bribe: isbloxroute ? bribe : 0,
          //   use_tpu_client: false,
        }),
      })

      return handleApiResponse(res)
    },
  })
}

export default useSwapMutation
