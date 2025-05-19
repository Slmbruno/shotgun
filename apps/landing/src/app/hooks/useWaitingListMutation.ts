import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

const useWaitingListMutation = () => {
  return useMutation<{ email: string; status: string }, Error, string>({
    mutationFn: async (email: string) => {
      const res = await fetch("https://shotgun-api.pulsar.finance/early-access/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      if (res.status === 400) {
        return { email, status: "duplicated" }
      }

      if (res.status === 200) {
        return { email, status: "success" }
      }

      if (res.status === 422) {
        return { email, status: "error" }
      }

      if (!res.ok) {
        throw new Error("Failed to add to waiting list")
      }

      return handleApiResponse(res)
    },
  })
}

export default useWaitingListMutation
