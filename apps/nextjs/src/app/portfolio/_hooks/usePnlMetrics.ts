import { useMemo } from "react"

const parseDate = (date: Date) => {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

const usePnlMetrics = (data: Record<string, number | null> | undefined) => {
  return useMemo(() => {
    const localDailyPnlHistoryMap = new Map(
      Object.entries(data?.timeseries ?? {}).map(([date, pnl]) => {
        const dateKey = parseDate(new Date(Number(date) * 1000))
        return [dateKey, Number(pnl ?? 0)]
      })
    )

    const dailyTotalEntries = Array.from(localDailyPnlHistoryMap.entries())

    const dailyPnL: [string, number][] = []

    const topPnlMap = new Map<number, { day: number; value: number }>()
    const monthStreaks = new Map<number, { currStreak: number; maxStreak: number }>()

    for (const [dateKey, pnl] of dailyTotalEntries) {
      const month = dateKey.split("-")[1]

      let closestValue = 0

      dailyTotalEntries.some(([key, value]) => {
        if (key !== dateKey) {
          closestValue = value
          return false
        }

        return true
      })

      const dayPnL = Number(pnl) - closestValue

      if (dayPnL > 0) {
        const updatedCurrStreak = (monthStreaks.get(Number(month))?.currStreak ?? 0) + 1

        const updatedMaxStreak = Math.max(
          updatedCurrStreak,
          monthStreaks.get(Number(month))?.maxStreak ?? 0
        )

        monthStreaks.set(Number(month), {
          currStreak: updatedCurrStreak,
          maxStreak: updatedMaxStreak,
        })
      } else {
        monthStreaks.set(Number(month), {
          currStreak: 0,
          maxStreak: monthStreaks.get(Number(month))?.maxStreak ?? 0,
        })
      }

      const currentMonthValue = topPnlMap.get(Number(month))

      if (!currentMonthValue || currentMonthValue.value < dayPnL) {
        topPnlMap.set(Number(month), {
          day: Number(dateKey.split("-")[2]),
          value: dayPnL,
        })
      }

      dailyPnL.push([dateKey, dayPnL])
    }

    return {
      dailyPnlMap: new Map(
        dailyPnL.map(([date, pnl]) => [
          date,
          { value: pnl, isTopPnl: topPnlMap.get(Number(date.split("-")[1]))?.value === pnl },
        ])
      ),
      monthStreaks,
      firstMonth: new Date(Number(Object.keys(data?.timeseries ?? {})[0]) * 1000),
      lastMonth: new Date(
        Number(
          Object.keys(data?.timeseries ?? {})[Object.keys(data?.timeseries ?? {}).length - 1]
        ) * 1000
      ),
    }
  }, [data?.timeseries])
}

export default usePnlMetrics
