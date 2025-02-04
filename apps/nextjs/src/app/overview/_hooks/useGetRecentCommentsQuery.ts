import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Comment } from "../_components/SocialFeed/types"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../queryKeys"

const useGetRecentCommentsQuery = () => {
  return useQuery<Comment[]>({
    queryKey: queryKeys.recentComments,
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_recent_comments`)

      url.searchParams.append("offset", "0")
      url.searchParams.append("limit", "10")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGetRecentCommentsQuery
