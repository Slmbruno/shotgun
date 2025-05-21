import { UserFill } from "@shotgun/types/hyperliquid"
import handleApiResponse from "@shotgun/utils/api"

export async function fetchUserFills(address: string): Promise<UserFill[]> {
  const url = new URL(`https://api.hyperliquid.xyz/info`)

  let allFills: UserFill[] = []
  let startTime = 0

  for (let i = 0; i < 5; i++) {
    const res = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "userFillsByTime",
        user: address,
        aggregateByTime: true,
        startTime: startTime,
      }),
    })

    const fills = await handleApiResponse<UserFill[]>(res)

    if (!fills.length) break

    allFills = [...allFills, ...fills]

    if (fills.length < 2000) break

    const lastFill = fills[fills.length - 1]

    if (!lastFill) break

    startTime = lastFill.time
  }

  return allFills.reverse()
}
