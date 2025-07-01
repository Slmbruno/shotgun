export function parseInputValue(value: string): string {
  // Convert commas to dots and only allow numbers and dots
  const sanitizedValue = value.replace(/,/g, ".").replace(/[^0-9.]/g, "")

  // Ensure only one decimal point by splitting on dots and keeping only the first
  const parts = sanitizedValue.split(".")

  if (parts.length > 2) {
    const result = parts[0] + "." + parts.slice(1).join("")
    // Add leading zero if value starts with decimal point
    return result.startsWith(".") ? "0" + result : result
  }

  if (sanitizedValue.length > 1 && sanitizedValue.startsWith(".")) {
    return "0" + sanitizedValue
  }

  return sanitizedValue
}
