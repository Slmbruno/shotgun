import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type TwitterUserPublicMetrics = {
  followers_count: number
  following_count: number
}

export type TwitterUserData = {
  name: string
  username: string
  created_at: string | null
  description: string
  location: string
  profile_image_url: string
  cover_image_url: string
  public_metrics: TwitterUserPublicMetrics
  verified: boolean
  url: string
}

const useTwitterProfileQuery = (
  baseUrl: string,
  username: string,
  queryOptions?: Partial<UseQueryOptions<TwitterUserData>>
) => {
  return useQuery<TwitterUserData>({
    queryKey: queryKeys.profile(username),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/twitter/user/${encodeURIComponent(username)}`)
      const res = await fetch(url.toString(), { headers: { "Content-Type": "application/json" } })
      return handleApiResponse(res)
    },
    enabled: !!username,
    staleTime: 600_000,
    gcTime: 600_000,
    ...queryOptions,
  })
}

export default useTwitterProfileQuery
