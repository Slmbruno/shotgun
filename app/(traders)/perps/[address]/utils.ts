export function getTraderTag(vol: number, description?: boolean) {
  if (vol > 500_000) {
    return `🐋${description ? " WHALE" : ""}`
  } else if (vol > 100_000) {
    return `🦈${description ? " SHARK" : ""}`
  } else if (vol > 1_000) {
    return `🐟${description ? " FISH" : ""}`
  }

  return null
}
