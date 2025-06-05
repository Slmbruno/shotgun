import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

type WaitingListResponse = {
  user_id: string
  position: number
  referrals_count: number
}

const useWaitingListQuery = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<WaitingListResponse>({
    queryFn: async () => {
      const url = new URL(`${env.NEXT_PUBLIC_API_PATH}/early-access/waiting-list`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    queryKey: ["waiting-list"],
    enabled: !!authToken,
  })
}

export default useWaitingListQuery
