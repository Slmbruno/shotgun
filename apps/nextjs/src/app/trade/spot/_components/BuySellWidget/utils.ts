import { TokenInfo } from "@shotgun/types/trending"

export function parseInputValue(value: string, maxDecimals?: number): string {
  // Convert commas to dots and only allow numbers and dots
  const sanitizedValue = value.replace(/,/g, ".").replace(/[^0-9.]/g, "")

  // Ensure only one decimal point by splitting on dots and keeping only the first
  const parts = sanitizedValue.split(".")

  let result: string
  if (parts.length > 2) {
    result = parts[0] + "." + parts.slice(1).join("")
    // Add leading zero if value starts with decimal point
    result = result.startsWith(".") ? "0" + result : result
  } else {
    result = sanitizedValue
    if (sanitizedValue.startsWith(".")) {
      result = "0" + sanitizedValue
    }
  }

  // Apply maxDecimals limit
  if (maxDecimals !== undefined && result.includes(".")) {
    const [integerPart = "", decimalPart = ""] = result.split(".")
    if (decimalPart.length > maxDecimals) {
      return maxDecimals === 0 ? integerPart : integerPart + "." + decimalPart.slice(0, maxDecimals)
    }
  }

  return result
}

export const computeTargetPrice = (
  tokenInfo: TokenInfo,
  currentMktCap: number,
  limitMktCap: number
): number => {
  return (limitMktCap * tokenInfo.pool.price) / currentMktCap
}
