import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export type ExportPrivateKeyMutationsArgs = {
  public_key: string
}

const useExportPrivateKeyMutation = (
  baseUrl: string,
  public_key: string,
  queryOptions?: Partial<UseQueryOptions<Record<string, string>, ApiError, Record<string, string>>>
) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery({
    queryKey: ["export-private-key", public_key],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/wallets/${public_key}/export-private-key`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse<Record<string, string>>(res)
    },
    ...queryOptions,
  })
}

export default useExportPrivateKeyMutation
