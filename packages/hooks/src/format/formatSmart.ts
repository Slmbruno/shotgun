export function formatSmartNumber(number: number, allowedDigits = 4, useSubscript = true): string {
  // --- Guard clauses ---
  if (allowedDigits < 4) {
    throw new Error("Allowed digits must be >= 4")
  }

  const isNegative = number < 0
  const sign = isNegative ? "-" : ""
  const absValue = Math.abs(number)

  // --- Large numbers: use suffixes (K, M, B, T) ---
  if (absValue >= 1e3) {
    const parts = absValue.toPrecision(3).split("e")

    const exponent =
      parts.length === 1 ? 0 : Math.floor(Math.min(parseInt(parts[1]?.slice(1) ?? "0", 10), 14) / 3)

    const scaled = Number((absValue / Math.pow(10, 3 * exponent)).toPrecision(3))

    const suffixes = ["", "K", "M", "B", "T"]
    const suffix = suffixes[exponent]

    if (scaled === 1000) {
      return "1" + suffixes[exponent + 1]
    }

    return sign + scaled + suffix
  }

  // --- Small numbers ---
  const normalized = normalizeNumber(absValue.toString())
  let totalLength = normalized.length + (sign ? 1 : 0)

  const parts = normalized.split(".")
  if (parts.length === 2) totalLength -= 1

  if (totalLength <= allowedDigits) {
    return sign + normalized
  }

  const intPart = parts[0] ?? ""
  const fracPart = parts[1] ?? ""
  let precision = allowedDigits - intPart.length - (sign ? 1 : 0)

  // --- Numbers >= 1 but < 1000 ---
  if (absValue >= 1) {
    const factor = Math.pow(10, precision)
    const rounded = Math.round(absValue * factor) / factor
    return rounded === 1000 ? "1K" : sign + rounded
  }

  // --- Very small decimals ---
  let firstNonZeroIndex = 0
  for (let i = 0; i < fracPart.length; i++) {
    if (fracPart[i] !== "0") {
      firstNonZeroIndex = i
      break
    }
  }

  const leadingZeros = fracPart.substring(0, firstNonZeroIndex)
  const rest = fracPart.substring(firstNonZeroIndex)

  const subscript = toSubscript(leadingZeros)

  if (subscript === "₁") {
    precision -= 1
  } else if (subscript !== "₀") {
    precision -= subscript.length + 1
  }

  const divisor = Math.pow(10, rest.length - precision)
  const roundedFrac = Math.round(Number(rest) / divisor).toString()

  const trimmed = trimTrailingZeros(roundedFrac)

  // --- Handle overflow in fractional rounding ---
  if (roundedFrac.length > precision) {
    if (subscript === "₀") return sign + "1"

    const prevSub = toSubscript(leadingZeros.substring(0, leadingZeros.length - 1))

    if (prevSub === "₀") {
      return sign + "0." + trimmed
    } else if (prevSub === "₁") {
      return sign + intPart + ".0" + trimmed
    } else {
      return useSubscript
        ? sign + intPart + ".0" + prevSub + trimmed
        : fallbackFormat(sign + intPart + ".0" + prevSub + trimmed)
    }
  }

  // --- Normal fractional formatting ---
  if (subscript === "₀") {
    return sign + intPart + "." + trimmed
  } else if (subscript === "₁") {
    return sign + intPart + ".0" + trimmed
  } else {
    return useSubscript
      ? sign + intPart + ".0" + subscript + trimmed
      : fallbackFormat(sign + intPart + ".0" + subscript + trimmed)
  }
}

function normalizeNumber(input: string | number): string {
  let str = String(input)
  let sign = ""

  if (str.startsWith("-")) {
    str = str.substring(1)
    sign = "-"
  }

  const parts = str.split(/[eE]/)
  if (parts.length < 2) {
    return sign + str
  }

  const exponent = parseInt(parts[1] ?? "0", 10)
  if (exponent === 0) {
    return sign + parts[0]
  }

  let [intPart, fracPart = ""] = (parts[0] ?? "").split(".")

  if (exponent > 0) {
    if (exponent > fracPart.length) {
      fracPart += "0".repeat(exponent - fracPart.length)
    }
    fracPart = fracPart.slice(0, exponent) + "." + fracPart.slice(exponent)
    if (fracPart.endsWith(".")) {
      fracPart = fracPart.slice(0, -1)
    }
  } else {
    const zerosNeeded = Math.abs(exponent) - (intPart?.length ?? 0)
    if (zerosNeeded > 0) {
      intPart = "0".repeat(zerosNeeded) + (intPart ?? "")
    }
    intPart = (intPart ?? "").slice(0, exponent) + "." + (intPart ?? "").slice(exponent)
    if (intPart.startsWith(".")) {
      intPart = "0" + intPart
    }
  }

  return sign + intPart + fracPart
}

// Converts a count of leading zeros into subscript digits
function toSubscript(leadingZeros: string): string {
  const count = leadingZeros.length
  const subscripts = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"]

  return String(count)
    .split("")
    .map((digit) => subscripts[parseInt(digit, 10)])
    .join("")
}

const o: Record<string, string> = {
  "₀": "<sub>0</sub>",
  "₁": "<sub>1</sub>",
  "₂": "<sub>2</sub>",
  "₃": "<sub>3</sub>",
  "₄": "<sub>4</sub>",
  "₅": "<sub>5</sub>",
  "₆": "<sub>6</sub>",
  "₇": "<sub>7</sub>",
  "₈": "<sub>8</sub>",
  "₉": "<sub>9</sub>",
}

// Applies character replacements based on a mapping object `o`
function fallbackFormat(str: string): string {
  let result = str
  Object.keys(o).forEach((key) => {
    result = result.replace(new RegExp(key, "g"), o[key]!)
  })
  return result
}

// Removes trailing zeros from fractional part
function trimTrailingZeros(str: string): string {
  let len = str.length
  while (len > 0 && str[len - 1] === "0") len--
  return str.substring(0, len)
}
