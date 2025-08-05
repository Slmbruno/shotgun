import { useQuery } from "@tanstack/react-query"

import { Mission } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./account/queryKeys"

interface MissionsResponse {
  missions: Mission[]
}

const useMissionsQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<MissionsResponse>({
    queryKey: queryKeys.missions,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/missions/me`)
      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })
      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useMissionsQuery
