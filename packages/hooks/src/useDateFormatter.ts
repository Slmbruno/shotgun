import { useCallback } from "react"

import { useAccountStore } from "@shotgun/zustand"

const useDateFormatter = () => {
  const dateFormat = useAccountStore((s) => s.dateFormat)

  return useCallback(
    (timestamp: number, options?: Intl.DateTimeFormatOptions) =>
      new Date(timestamp * 1000).toLocaleDateString(dateFormat, options),
    [dateFormat]
  )
}

export default useDateFormatter
