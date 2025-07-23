import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export type ExportPrivateKeyMutationsArgs = {
  public_key: string
}

const useExportPrivateKeyMutation = (
  baseUrl: string,
  public_key: string,
  queryOptions?: Partial<UseQueryOptions<string, ApiError, string>>
) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<string, ApiError, string>({
    queryKey: ["export-private-key"],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/export-private-key`)

      url.searchParams.set("public_key", public_key)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    ...queryOptions,
  })
}

export default useExportPrivateKeyMutation
