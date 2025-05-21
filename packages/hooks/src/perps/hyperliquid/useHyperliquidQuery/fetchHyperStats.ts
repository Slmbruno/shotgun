import { HyperStats } from "@shotgun/types/hyperliquid"
import handleApiResponse from "@shotgun/utils/api"

export async function fetchHyperStats(address: string): Promise<HyperStats> {
  const url = new URL(`https://hyperdash.info/api/hyperdash/trader-stats-v2`)

  url.searchParams.append("address", address)

  const res = await fetch(url.toString())

  return handleApiResponse<HyperStats>(res)
}
