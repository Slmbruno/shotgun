import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import type { TwitterUserData } from "./useTwitterProfileQuery"
import { queryKeys } from "./queryKeys"

export type TwitterCommunityData = {
  name: string
  description: string
  member_count: number
  created_at: string
  cover_image_url: string
  creator: TwitterUserData
}

const useTwitterCommunityQuery = (
  baseUrl: string,
  id: string,
  queryOptions?: Partial<UseQueryOptions<TwitterCommunityData>>
) => {
  return useQuery<TwitterCommunityData>({
    queryKey: queryKeys.community(id),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/twitter/community/${encodeURIComponent(id)}`)
      const res = await fetch(url.toString(), { headers: { "Content-Type": "application/json" } })
      return handleApiResponse(res)
    },
    enabled: !!id,
    staleTime: 600_000,
    gcTime: 600_000,
    ...queryOptions,
  })
}

export default useTwitterCommunityQuery
