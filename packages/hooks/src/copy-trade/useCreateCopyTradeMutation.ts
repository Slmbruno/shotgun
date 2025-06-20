import { useMutation } from "@tanstack/react-query"

import { CopyTrade } from "@shotgun/types/copy-trade"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useCreateCopyTradeMutation = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  const profile = useAccountStore((s) => s.profile)

  return useMutation<CopyTrade, ApiError, CopyTrade>({
    mutationFn: async (copyTrade) => {
      const url = new URL(`${baseUrl}/me/copy_trade`)

      url.searchParams.set("suborganization_name", profile?.id ?? "")

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(copyTrade),
      })

      return handleApiResponse(res)
    },
  })
}

export default useCreateCopyTradeMutation
