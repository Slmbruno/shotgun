import { useCallback } from "react"

import useSettingsStore from "../stores/useSettingsStore"

const useDateFormatter = () => {
  const dateFormat = useSettingsStore((s) => s.dateFormat)

  return useCallback(
    (timestamp: number, options?: Intl.DateTimeFormatOptions) =>
      new Date(timestamp * 1000).toLocaleDateString(dateFormat, options),
    [dateFormat]
  )
}

export default useDateFormatter
