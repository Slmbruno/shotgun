import { useMutation } from "@tanstack/react-query"

import { ExecutionSettings, LimitOrder, OrderType, SwapArgs } from "@shotgun/types/execution"
import { SOLANA_DECIMALS } from "@shotgun/types/solana"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

type CreateLimitOrdersArgs = {
  swapArgs: SwapArgs
  targetPrice: number
  startPrice: number
  orderType: OrderType
  tokenDecimals: number
}

function toBigInt(value: string) {
  return BigInt(Math.floor(Number(value) * 10 ** SOLANA_DECIMALS))
}

const useExecuteLimitOrderMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<LimitOrder, ApiError, CreateLimitOrdersArgs>({
    mutationFn: async (orderArgs) => {
      const { swapArgs, targetPrice, startPrice, orderType, tokenDecimals } = orderArgs

      const prioFeeMult = swapArgs.preset.autoFee ? 0.8 : 1
      const bribeFeeMult = swapArgs.preset.autoFee ? 0.2 : 1

      const executionSettings: ExecutionSettings = {
        use_jito: swapArgs.preset.antiMEV,
        prio_fee: {
          auto_fee: swapArgs.preset.autoFee,
          fee: toBigInt(swapArgs.preset.prioFee),
          max_fee: toBigInt(swapArgs.preset.maxFee) * BigInt(prioFeeMult),
        },
        bribe: {
          auto_fee: swapArgs.preset.autoFee,
          fee: toBigInt(swapArgs.preset.bribe),
          max_fee: toBigInt(swapArgs.preset.maxFee) * BigInt(bribeFeeMult),
        },
      }

      const res = await fetch(`${baseUrl}/users/me/limit_order`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          wallet_address: swapArgs.wallet_address,
          token_address: orderType === OrderType.BUY ? swapArgs.to_token : swapArgs.from_token,
          token_decimals: tokenDecimals,
          amount: swapArgs.amountWithDecimals.toString(),
          action: orderType.toUpperCase(),
          expire_at: null, // TODO: add expire at
          triggers: [
            {
              type: "PRICE",
              value: targetPrice.toString(),
              condition: startPrice > targetPrice ? "LTE" : "GTE",
            },
          ],
          auto_fee: swapArgs.preset.autoFee,
          auto_bribe: swapArgs.preset.autoFee,
          max_slippage_decimal: Number(swapArgs.preset.slippage) / 100,
          action_settings: executionSettings,
        }),
      })
      return handleApiResponse<LimitOrder>(res)
    },
  })
}

export default useExecuteLimitOrderMutation
