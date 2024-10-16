import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import handleApiResponse, { ApiError } from "../../../utils/api"

// TODO
const getCookieValue = (): string | undefined => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; referral=`)

  if (parts.length === 2) {
    return parts.pop()?.split(";").shift()
  }

  return undefined
}
// TODO
const deleteCookie = () => {
  document.cookie = `referral=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
}

type InputArgs = {
  address: string
}

// TODO => optimistic update
const useCreateUserMutation = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ address }) => {
      const url = new URL(`${apiBaseUrl}/user_account/new_user_account`)

      url.searchParams.append("login_id", address ?? (wallet?.address || ""))
      url.searchParams.append("wallet_address", address ?? (wallet?.address || ""))

      const referralCode = getCookieValue()

      if (referralCode) {
        url.searchParams.append("referral", referralCode)
      }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      toast.success("User created successfully")
      deleteCookie()
    },
  })
}

export default useCreateUserMutation
