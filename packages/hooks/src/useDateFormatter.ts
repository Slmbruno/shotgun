import { useCallback, useEffect } from "react"
import useLocalStorageState from "use-local-storage-state"

import { TimezoneId, timezoneMapping } from "@shotgun/constants"
import { useAccountStore } from "@shotgun/zustand"

export const TIMEZONE_STORAGE_KEY = "shotgun_timezone"

export const getValidTimezone = (userTimezone: string): TimezoneId => {
  // Check if user's timezone is in our timezone mapping
  if (userTimezone in timezoneMapping) {
    return userTimezone as TimezoneId
  }
  // Default to UTC if not found
  return "Etc/UTC"
}

const useDateFormatter = () => {
  const [timeZone, setTimeZone] = useLocalStorageState<TimezoneId>(TIMEZONE_STORAGE_KEY, {
    defaultValue: getValidTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone),
  })

  useEffect(() => {
    const validatedTimezone = getValidTimezone(timeZone)

    if (validatedTimezone !== timeZone) {
      setTimeZone(validatedTimezone)
    }
  }, [timeZone, setTimeZone])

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
