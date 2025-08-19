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

  const prefix = numberValue < 0 && !options?.absolute ? "-" : options?.signed ? "+" : ""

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

  const prefix = numberValue < 0 ? "-" : options?.signed ? "+" : ""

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
  formattedValue = formattedValue.replace(/(\.\d*?[1-9])0+|\.0*$/, "$1")

  // Handle very small numbers with subscript notation
  if (Math.abs(value) < 0.001 && value !== 0) {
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
