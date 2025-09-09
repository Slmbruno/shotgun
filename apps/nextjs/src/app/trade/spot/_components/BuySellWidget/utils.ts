import { toast } from "sonner"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { WalletBalances } from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import { SOLANA_DECIMALS } from "@shotgun/types/solana"
import { TokenInfo } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

import { LimitOrder } from "~/app/orders/types"
import { executionApiBaseUrl } from "~/constants"
import { validateWallets } from "./transactions"

export const MIN_BLOXROUTE_AMOUNT = 0.001

export function parseInputValue(value: string, maxDecimals?: number): string {
  // Convert commas to dots and only allow numbers and dots
  const sanitizedValue = value.replace(/,/g, ".").replace(/[^0-9.]/g, "")

  // Ensure only one decimal point by splitting on dots and keeping only the first
  const parts = sanitizedValue.split(".")

  let result: string
  if (parts.length > 2) {
    result = parts[0] + "." + parts.slice(1).join("")
    // Add leading zero if value starts with decimal point
    result = result.startsWith(".") ? "0" + result : result
  } else {
    result = sanitizedValue
    if (sanitizedValue.startsWith(".")) {
      result = "0" + sanitizedValue
    }
  }

  // Apply maxDecimals limit
  if (maxDecimals !== undefined && result.includes(".")) {
    const [integerPart = "", decimalPart = ""] = result.split(".")
    if (decimalPart.length > maxDecimals) {
      return maxDecimals === 0 ? integerPart : integerPart + "." + decimalPart.slice(0, maxDecimals)
    }
  }

  return result
}

type CreateLimitOrdersArgs = {
  swapArgs: SwapArgs
  targetPrice: number
  startPrice: number
  orderType: "buy" | "sell"
  tokenDecimals: number
}

export const computeTargetPrice = (
  tokenInfo: TokenInfo,
  currentMktCap: number,
  limitMktCap: number
): number => {
  return (limitMktCap * tokenInfo.pool.price) / currentMktCap
}

export async function execLimitOrder(
  authToken: string,
  orderArgs: CreateLimitOrdersArgs
): Promise<LimitOrder> {
  const { swapArgs, targetPrice, startPrice, orderType, tokenDecimals } = orderArgs
  const res = await fetch(`${executionApiBaseUrl}/users/me/limit_order`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      wallet_address: swapArgs.wallet_address,
      token_address: orderType === "buy" ? swapArgs.to_token : swapArgs.from_token,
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
      action_settings: {
        gas_price: Number(swapArgs.preset.prioFee) * 10 ** SOLANA_DECIMALS,
        gas_limit: 0,
        use_jito: swapArgs.preset.antiMEV,
        jito_bribe: swapArgs.preset.antiMEV ? Number(swapArgs.preset.bribe) : 0,
        use_bloxroute:
          Number(swapArgs.preset.bribe) >= MIN_BLOXROUTE_AMOUNT && !swapArgs.preset.antiMEV,
        bloxroute_bribe:
          Number(swapArgs.preset.bribe) >= MIN_BLOXROUTE_AMOUNT && !swapArgs.preset.antiMEV
            ? Number(swapArgs.preset.bribe)
            : 0,
      },
    }),
  })

  return handleApiResponse<LimitOrder>(res)
}

export async function createLimitOrders(
  authToken: string,
  ordersArgs: CreateLimitOrdersArgs[]
): Promise<LimitOrder[]> {
  const promises = ordersArgs.map(async (orderArgs) => {
    const order = await execLimitOrder(authToken, orderArgs)
    if ("error" in order) return
    toast.success("Limit order created")
    return order
  })
  const orders = await Promise.all(promises)
  return orders.filter((order) => order !== undefined)
}

export const onLimitOrder = async (
  limitMktCap: string,
  currentMktCap: number,
  swapArgs: React.RefObject<SwapArgs[] | null>,
  tokenInfo: TokenInfo | undefined,
  tradeType: "buy" | "sell",
  buyAmount: string,
  sellAmount: string,
  currentPreset: TradingPresetSettings,
  walletBalances: WalletBalances | undefined,
  authToken: string | null
) => {
  if (!swapArgs.current || !tokenInfo) {
    console.log("no valid args or token", swapArgs.current, tokenInfo)
    return
  }
  const isBuy = tradeType === "buy"
  const tokenDecimals = tokenInfo.metadata.decimals

  const { valid } = validateWallets({
    swapArgs: swapArgs.current,
    walletBalances: walletBalances ?? {},
    amount: isBuy ? buyAmount : sellAmount,
    inDecimals: isBuy ? SOLANA_DECIMALS : tokenDecimals,
    outDecimals: isBuy ? tokenDecimals : SOLANA_DECIMALS,
    currentPreset,
    isBuy: isBuy,
  })
  const validWallets = valid

  if (!validWallets.length || !authToken) return
  await createLimitOrders(
    authToken,
    validWallets.map((swapArgs) => ({
      swapArgs: swapArgs,
      targetPrice: computeTargetPrice(tokenInfo, currentMktCap, Number(limitMktCap)),
      startPrice: tokenInfo.pool.price,
      orderType: tradeType,
      tokenDecimals: tokenInfo.metadata.decimals!,
    }))
  )
}
