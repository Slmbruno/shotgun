import { useCallback } from "react"

import { useAccountStore } from "@shotgun/zustand"

const useTimeFormat = () => {
  const dateFormat = useAccountStore((s) => s.dateFormat)

  return useCallback(
    (timestamp: number, options?: Intl.DateTimeFormatOptions) =>
      new Date(timestamp * 1000).toLocaleTimeString(dateFormat, options),
    [dateFormat]
  )
}

export default useTimeFormat
