import * as hl from "@nktkas/hyperliquid"

async function fetchUserFills(address: string, startTime: number) {
  const url = new URL(`https://api.hyperliquid.xyz/info`)

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "userFillsByTime",
      user: address,
      aggregateByTime: true,
      startTime,
    }),
  })

  if (!res.ok) {
    throw new Error("Failed to fetch fills")
  }

  return res.json() as Promise<hl.Fill[]>
}

export const getUserFills = async (address: string): Promise<hl.Fill[]> => {
  let allFills: hl.Fill[] = []
  let lastTimestamp = 0

  for (let i = 0; i < 5; i++) {
    const fills = await fetchUserFills(address, lastTimestamp)

    if (fills.length === 0) break

    allFills = [...allFills, ...fills]

    if (fills.length < 2000) break

    const lastFill = fills[fills.length - 1]

    if (!lastFill) break

    lastTimestamp = lastFill.time
  }

  return allFills.reverse()
}
