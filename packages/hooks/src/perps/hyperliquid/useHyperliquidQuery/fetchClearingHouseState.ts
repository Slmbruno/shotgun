import { AssetPosition } from "@shotgun/types/hyperliquid"
import handleApiResponse from "@shotgun/utils/api"

type Summary = {
  accountValue: string
  totalNtlPos: string
  totalRawUsd: string
  totalMarginUsed: string
}

type ClearingHouseState = {
  assetPositions: AssetPosition[]
  crossMaintenanceMarginUsed: string
  crossMarginSummary: Summary
  marginSummary: Summary
  time: number
  withdrawable: string
}

export async function fetchClearingHouseState(address: string): Promise<ClearingHouseState> {
  const url = new URL(`https://api.hyperliquid.xyz/info`)

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "clearinghouseState",
      user: address,
    }),
  })

  return handleApiResponse(res)
}
