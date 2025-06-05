import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type ExportWalletMnemonicQueryArgs = {
  wallet_id: string
}

type Response = {
  code: string
  detail: string
  is_success: true
}

const useExportWalletMnemonicQuery = (
  baseUrl: string,
  args: ExportWalletMnemonicQueryArgs,
  options?: Partial<UseQueryOptions<Response, ApiError>>
) => {
  const authToken = useAccountStore((s) => s.authToken)

  const userId = useAccountStore((s) => s.profile?.execution?.user_id)
  const orgId = useAccountStore((s) => s.profile?.execution?.organization_id)

  return useQuery<Response, ApiError>({
    queryKey: queryKeys.exportWalletMnemonic(args),
    queryFn: async () => {
      const url = new URL(
        `${baseUrl}/execution/api/orgs/${orgId}/users/${userId}/wallet_mnemonic?wallet_id=${args.wallet_id}`
      )

      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    ...options,
  })
}

export default useExportWalletMnemonicQuery
