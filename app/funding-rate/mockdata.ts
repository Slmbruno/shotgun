type HeatmapData = {
  x: number // Unix timestamp in milliseconds
  y: string
  value: number
}

const categories: string[] = [
  "BTC",
  "ETH",
  "SOL",
  "XRP",
  "DOGE",
  "BNB",
  "1000PEPE",
  "SUI",
  "WIF",
  "NEAR",
  "HBAR",
]

// Utility function to generate random numbers within a range
function getRandomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

// Function to create mock data for specific date ranges
function generateValueForDateRange(dayIndex: number): number {
  if (dayIndex < 15) {
    // First 15 days
    return getRandomInRange(-150, 120)
  } else if (dayIndex < 25) {
    // Days 16 to 24
    return getRandomInRange(-15, 150)
  } else {
    // Remaining days
    return getRandomInRange(-20, 20)
  }
}

// Function to generate heatmap data
export function generateData(numDays: number): {
  xAxisCategories: number[] // Timestamps
  yAxisCategories: string[] // Categories
  seriesData: [number, number, number][] // Heatmap series data
} {
  // Generate date range for the past `numDays`
  const dates: Date[] = Array.from({ length: numDays }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - i)
    return date
  })

  const heatmapData: HeatmapData[] = []

  dates.forEach((date, dayIndex) => {
    const timestamp = date.getTime() // Get Unix timestamp in milliseconds
    categories.forEach((category) => {
      const value = generateValueForDateRange(dayIndex)
      heatmapData.push({ x: timestamp, y: category, value })
    })
  })

  const xAxisCategories = dates.map((d) => d.getTime()) // Unix timestamps
  const yAxisCategories = categories

  const seriesData: [number, number, number][] = heatmapData.map((datapoint) => [
    xAxisCategories.indexOf(datapoint.x),
    yAxisCategories.indexOf(datapoint.y),
    datapoint.value,
  ])

  return {
    xAxisCategories,
    yAxisCategories,
    seriesData,
  }
}

// Example usage
const numDays = 90
const { xAxisCategories, yAxisCategories, seriesData } = generateData(numDays)

export { xAxisCategories, yAxisCategories, seriesData }
