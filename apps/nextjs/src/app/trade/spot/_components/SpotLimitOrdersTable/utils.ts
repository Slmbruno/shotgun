import { useQuery } from "@tanstack/react-query"

import { TokenMetadata } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"

import { LimitOrder, OrderStatus, OrderType } from "~/app/orders/types"
import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { LimitOrderRowData, TokenMetadataResponse } from "./types"

export async function fetchAndSetMissingTokenMetadata(
  authToken: string | null,
  data: LimitOrder[],
  tokenMetadataRef: React.RefObject<Record<string, TokenMetadata>>,
  setTokenMetadataMap: React.Dispatch<React.SetStateAction<Record<string, TokenMetadata>>>
) {
  if (!authToken || !data.length) return

  const tokenAddresses = new Set(data.map((order) => getOrderTargetTokenAddress(order)))

  const missing = [...tokenAddresses].filter((a) => !tokenMetadataRef.current[a])
  if (missing.length === 0) return

  const fetched = await fetchTokensMetadata(authToken, missing)
  if (!fetched.length) return

  const missingRecord = Object.fromEntries(fetched.map((t) => [t.address, t])) as Record<
    string,
    TokenMetadata
  >

  setTokenMetadataMap((prev) => {
    const trulyMissingNow = Object.keys(missingRecord).filter((a) => !(a in prev))
    if (trulyMissingNow.length === 0) return prev
    const merged = { ...prev, ...missingRecord }
    tokenMetadataRef.current = merged
    return merged
  })
}

export function useUserPendingLimitOrders(authToken: string | null) {
  return useQuery({
    queryKey: ["user-limit-orders", authToken],
    queryFn: () => getUserPendingLimitOrders(authToken),
    enabled: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchInterval: false,
    staleTime: Infinity,
  })
}

export async function fetchTokensMetadata(
  authToken: string | null,
  addresses: string[]
): Promise<TokenMetadata[]> {
  if (!authToken || addresses.length === 0) return []
  const url = new URL(`${solanaApiBaseUrl}/tokens/multiple`)
  const res = await fetch(url.toString(), {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ tokens: addresses }),
  })
  const data = await handleApiResponse<TokenMetadataResponse>(res)

  return Object.entries(data.tokens).map(([address, token]) => ({
    address,
    decimals: token.decimals,
    chain: "solana",
    name: token.name,
    denom: token.denom,
    image: token.image,
  }))
}

export function getOrderTargetTokenAddress(order: LimitOrder): string {
  return order.order_type === OrderType.BUY ? order.to_token : order.from_token
}

export function limitOrdersToTableData(
  limitOrders: LimitOrder[],
  tokenMetadataMap: Record<string, TokenMetadata>
): LimitOrderRowData[] {
  return limitOrders.map((order) => {
    const targetTokenAddress = getOrderTargetTokenAddress(order)
    const tokenMetadata = tokenMetadataMap[targetTokenAddress]
    return {
      order_id: order.order_id,
      created_timestamp: order.created_timestamp,
      wallet_address: order.wallet_address,
      asset: tokenMetadata,
      type: order.order_type,
      amount: order.amount,
      price: order.target_price,
    }
  })
}

/////////////////////////
//      API CALLS      //
/////////////////////////

// Execution

export async function deleteSpotOrder(authToken: string | null, orderID: string): Promise<void> {
  if (!authToken) return
  const url = new URL(`${executionApiBaseUrl}/users/me/limit_order?order_id=${orderID}`)
  await fetch(url, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  })
}

export async function getUserPendingLimitOrders(authToken: string | null): Promise<LimitOrder[]> {
  if (!authToken) return []
  const url = new URL(`${executionApiBaseUrl}/users/me/limit_order`)
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  })
  return (await handleApiResponse<LimitOrder[]>(res)).filter(
    (order) => order.order_status === OrderStatus.PENDING
  )
}
