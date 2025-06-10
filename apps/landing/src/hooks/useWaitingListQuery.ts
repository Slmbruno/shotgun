import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { env } from "~/env"

type WaitingListResponse = {
  user_id: string
  position: number
  referrals_count: number
}

const useWaitingListQuery = (authToken: string | null) => {
  return useQuery<WaitingListResponse>({
    queryKey: ["waiting-list"],
    queryFn: async () => {
      const url = new URL(`${env.NEXT_PUBLIC_API_URL}/early-access/waiting-list`)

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

export default useWaitingListQuery
