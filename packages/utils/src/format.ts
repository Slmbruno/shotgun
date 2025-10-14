export const formatAddress = (address: string, addressCap?: number) => {
  const cap = addressCap ?? 4

  if (address.length <= cap * 2) return address

  const initialSubstring = address.substring(0, cap)

  // last cap characters
  const finalSubstring = address.substring(address.length - cap)

  const formattedAddress = initialSubstring + "..." + finalSubstring

  return formattedAddress
}

export type FormatOptions = {
  decimals?: number
  abbreviate?: boolean
  signed?: boolean
  absolute?: boolean
  precision?: number
}

export const formatAmount = (value?: number | string | null, options?: FormatOptions): string => {
  if (value === undefined || value === null) return "--/--"

  const numberValue = Number(value)
  const absValue = Math.abs(numberValue)

  const prefix =
    numberValue < 0 && !options?.absolute
      ? "-"
      : options?.signed
        ? numberValue === 0
          ? ""
          : "+"
        : ""

  // return prefix + formatSmartNumber(numberValue)

  if (options?.abbreviate && absValue >= 1_000) {
    return prefix + abbreviate(absValue, options)
  }

  if (options?.precision) {
    return prefix + formatValueWithPrecision(absValue, options.precision)
  }

  return prefix + formatValue(absValue, options?.decimals ?? 2)
}

export const formatPercentage = (
  number?: number | string | null,
  options?: Omit<FormatOptions, "absolute" | "absolute">
) => {
  if (number === undefined || number === null) return "--/--"

  const numberValue = Number(number)
  const absValue = Math.abs(numberValue)

  const prefix = numberValue < 0 ? "-" : options?.signed ? (numberValue === 0 ? "" : "+") : ""

  if (options?.abbreviate && absValue >= 1_000) {
    return prefix + abbreviate(absValue, options) + "%"
  }

  if (options?.precision) {
    return prefix + formatValueWithPrecision(absValue, options.precision) + "%"
  }

  return prefix + formatValue(absValue, options?.decimals ?? 2) + "%"
}

export function formatValueWithPrecision(value: number, precision: number): string {
  // Use toPrecision to handle precision, ensuring the result is not in exponential form
  let formattedValue = value.toPrecision(precision)

  // If the result includes exponential notation, force it to fixed-point format
  if (formattedValue.includes("e")) {
    formattedValue = value.toFixed(precision)
  }

  // Split the formatted value into integer and decimal parts
  const splitValue = formattedValue.split(".")

  const integerPart = splitValue[0] ?? ""
  const decimalPart = splitValue[1] ?? ""

  // Format only the integer part with commas, if the integer part exists and is greater than or equal to 1
  const formattedIntegerPart =
    Math.abs(Number(integerPart)) >= 1
      ? integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
      : integerPart

  // Recombine the integer and decimal parts (if the decimal part exists)
  formattedValue = decimalPart ? `${formattedIntegerPart}.${decimalPart}` : formattedIntegerPart

  // Remove any unnecessary trailing zeros after the decimal point
  formattedValue = formattedValue.replace(/(.+?)\.?0+$/, "")

  // Handle very small numbers with subscript notation
  if (Math.abs(value) < 0.01 && value !== 0) {
    const str = value.toFixed(10) // Use more precision to ensure we catch all zeros

    const match = /^0\.(0+)([1-9]\d*)/.exec(str)

    if (match?.[1] && match[2]) {
      const zeros = match[1].length
      const significant = match[2].slice(0, precision)
      const subscript = zeros
        .toString()
        .split("")
        .map((d) => String.fromCharCode(0x2080 + parseInt(d)))
        .join("")

      return `0.0${subscript}${significant}`
    }
  }

  return formattedValue
}

function formatValue(value: number, decimals: number) {
  const absValue = Math.abs(value)
  const sign = value < 0 ? "-" : ""

  // Split into integer and decimal parts
  const [integerPart = "0", decimalPart] = absValue.toFixed(decimals).split(".")

  // Format only the integer part with commas
  const formattedIntPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")

  // Recombine parts
  let formattedValue = decimalPart ? `${formattedIntPart}.${decimalPart}` : formattedIntPart

  if (decimals === 0) {
    return sign + formattedValue.replace(/\.00$/, "")
  }

  // Remove trailing zeros from decimal part
  formattedValue = formattedValue.replace(/\.?0+$/, "")

  return sign + formattedValue
}

export function abbreviate(num: number, options?: FormatOptions) {
  // Prevent displaying 1.62k, since 1620 has the same character count
  if (num < 1_000) {
    return formatValue(num, options?.decimals ?? 0)
  }

  const si = [
    { v: 1e3, s: "K" },
    { v: 1e6, s: "M" },
    { v: 1e9, s: "B" },
    { v: 1e12, s: "T" },
    { v: 1e15, s: "P" },
    { v: 1e18, s: "E" },
  ]

  let index = si.length - 1

  for (index = si.length - 1; index > 0; index--) {
    const val = si[index]

    if (val && num >= val.v) {
      break
    }
  }

  const val = si[index]

  if (!val) {
    throw new Error("Incompatible abbreviation")
  }

  // Handle edge case: if the result would be >= 1000 in current unit, use next higher unit
  const result = num / val.v
  const decimals = options?.decimals ?? 2
  const roundedResult = parseFloat(result.toFixed(decimals))
  const nextIndex = index + 1
  const nextVal = si[nextIndex]

  if (roundedResult >= 1000 && nextVal) {
    return parseFloat((num / nextVal.v).toFixed(decimals)).toString() + nextVal.s
  }

  return parseFloat(result.toFixed(decimals)).toString() + val.s
}

export function lamportsToSol(lamports: number): number {
  return lamports / 1_000_000_000
}

export function formatSolAmount(value?: number | string | null): string {
  return Number(value) < 1
    ? formatAmount(value, { precision: 2 })
    : formatAmount(value, { decimals: 2 })
}

// NEW VERSION

export function formartSmartNumberWithPrecisionCallback(
  allowedDigits: number,
  useSubscript = true
) {
  return (number: number) => {
    return formatSmartNumber(number, allowedDigits, useSubscript)
  }
}

export function formatSmartNumber(number: number, allowedDigits = 4, useSubscript = true): string {
  if (allowedDigits < 4) {
    throw new Error("Allowed digits must be >= 4")
  }

  const absNumber = Math.abs(number)
  if (absNumber >= 0.01 && absNumber < 10) allowedDigits = 3
  if (number >= 100_000 && number < 1_000_000 && allowedDigits == 4) allowedDigits = 5

  //const isNegative = number < 0
  //const sign = isNegative ? "-" : ""
  const sign = ""
  const absValue = Math.abs(number)

  // --- Large numbers: use suffixes (K, M, B, T) ---
  if (absValue >= 1e3) {
    const suffixes = ["", "K", "M", "B", "T"]
    let expIndex = Math.min(Math.floor(Math.log10(absValue) / 3), suffixes.length - 1)
    let suffix = suffixes[expIndex]
    const sig = Math.max(1, allowedDigits - 1)
    let base = absValue / Math.pow(10, 3 * expIndex)
    let scaled = Number(base.toPrecision(sig))
    if (scaled >= 1000 && expIndex < suffixes.length - 1) {
      expIndex += 1
      suffix = suffixes[expIndex]
      base = absValue / Math.pow(10, 3 * expIndex)
      scaled = Number(base.toPrecision(sig))
    }
    return sign + scaled + suffix
  }

  // --- Small numbers ---
  const normalized = normalizeNumber(absValue.toString())
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  let totalLength = normalized.length + (sign ? 1 : 0)

  const parts = normalized.split(".")
  if (parts.length === 2) totalLength -= 1

  if (totalLength <= allowedDigits) {
    return sign + normalized
  }

  const intPart = parts[0] ?? ""
  const fracPart = parts[1] ?? ""
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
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
