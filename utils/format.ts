export const formatAddress = (address: string, addressCap?: number) => {
  const cap = addressCap ?? 4

  if (address.length <= cap * 2) return address

  const initialSubstring = address.substring(0, cap)

  // last cap characters
  const finalSubstring = address.substring(address.length - cap)

  const formattedAddress = initialSubstring + '...' + finalSubstring

  return formattedAddress
}

interface FormatOptions {
  decimals?: number
  abbreviate?: boolean
  absolute?: boolean
}

export const formatAmount = (value?: number | string | null, options?: FormatOptions): string => {
  if (value === undefined || value === null) return '--/--'

  const numberValue = Number(value)
  const absValue = Math.abs(numberValue)

  const prefix = numberValue > 0 || options?.absolute ? '' : '-'

  if (options?.abbreviate && absValue >= 1000) {
    return prefix + abbreviateNumber(absValue)
  }

  return prefix + formatValue(absValue, options?.decimals ?? 2)
}

export const formatPercentage = (number?: number | string | null, options?: FormatOptions) => {
  if (number === undefined || number === null) return '--/--'

  const decimalPlaces = options?.decimals ?? 2

  const percentage = Number(number)

  const absValue = Math.abs(percentage)
  const prefix = percentage < 0 ? '-' : ''

  return prefix + absValue.toFixed(decimalPlaces) + '%'
}

function formatValue(value: number, decimalPlaces: number) {
  // Format the number with commas and appropriate decimal places
  let formattedValue = value.toFixed(decimalPlaces).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  if (decimalPlaces === 0) {
    formattedValue = formattedValue.replace(/\.00$/, '') // remove the decimal point and any decimals
  }

  return formattedValue
}

// Shorten long numbers to K, M, B ...
export function abbreviateNumber(num: number, voting?: boolean) {
  const si = [
    { v: 1e3, s: 'k' },
    { v: 1e6, s: 'M' },
    { v: 1e9, s: 'B' },
    { v: 1e12, s: 'T' },
    { v: 1e15, s: 'P' },
    { v: 1e18, s: 'E' },
  ]

  let index

  for (index = si.length - 1; index > 0; index--) {
    if (num >= si[index].v) {
      break
    }
  }

  if (voting) {
    return Math.trunc(num / si[index].v) + si[index].s
  }

  return (num / si[index].v).toFixed(2).replace(/\.0+$|(\.[0-9]*[1-9])0+$/, '$1') + si[index].s
}
