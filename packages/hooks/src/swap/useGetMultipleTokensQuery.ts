import { useQuery } from "@tanstack/react-query"

import { ExecutionToken } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useGetMultipleTokensQuery = (baseUrl: string, addresses: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<Record<string, ExecutionToken>>({
    queryKey: ["tokens", "multi"],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/multi`)

      const res = await fetch(url.toString(), {
        method: "POST",
        body: JSON.stringify(addresses),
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

export default useGetMultipleTokensQuery
