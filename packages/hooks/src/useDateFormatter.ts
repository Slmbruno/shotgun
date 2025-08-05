import { useCallback } from "react"
import useLocalStorageState from "use-local-storage-state"

import { useAccountStore } from "@shotgun/zustand"

export const TIMEZONE_STORAGE_KEY = "shotgun_timezone"

const useDateFormatter = () => {
  const [timeZone, setTimeZone] = useLocalStorageState(TIMEZONE_STORAGE_KEY, {
    defaultValue: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })

  const dateFormat = useAccountStore((s) => s.dateFormat)

  const formatDate = useCallback(
    (timestamp: number, options?: Intl.DateTimeFormatOptions) => {
      const date = new Date(timestamp * 1000)

      return date.toLocaleDateString(dateFormat, { ...options, timeZone })
    },
    [dateFormat, timeZone]
  )

  return { formatDate, timeZone, setTimeZone }
}

export default useDateFormatter
