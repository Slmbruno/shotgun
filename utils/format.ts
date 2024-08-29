interface FormatOptions {
  shortenLongNumbers?: boolean
  allowNegatives?: boolean
  absolute?: boolean
  decimals?: number
}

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
  shortenLongNumbers?: boolean
  allowNegatives?: boolean
}

export const formatPercentage = (number?: number | string | null, options?: FormatOptions) => {
  const decimalPlaces = options?.decimals || 2

  if (number === undefined || number === null) {
    return '--/--'
  }

  let percentage: number | string = Number(number)

  if (options?.absolute) {
    percentage = Math.abs(percentage)
  }

  percentage = percentage.toFixed(decimalPlaces)

  return `${percentage}%`
}

// Shorten long numbers to K M B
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

export const formatAmount = (value?: number | string | null, options?: FormatOptions): string => {
  if (value === undefined || value === null) return '--/--'

  const numberValue = Number(value)

  const decimalPlaces = options?.decimals ?? 2

  if (numberValue < 0.01 && numberValue !== 0) {
    if (options?.shortenLongNumbers && Math.abs(numberValue) >= 1000) {
      return '-' + abbreviateNumber(Math.abs(numberValue))
    }

    return (
      '-' +
      Math.abs(numberValue)
        .toFixed(decimalPlaces)
        .replace(/\d(?=(\d{3})+\.)/g, '$&,')
    )
  }

  if (options?.shortenLongNumbers && numberValue >= 1000) {
    return abbreviateNumber(numberValue)
  }

  return numberValue.toFixed(decimalPlaces).replace(/\d(?=(\d{3})+\.)/g, '$&,')
}
