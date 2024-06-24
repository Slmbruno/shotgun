interface FormatOptions {
  shortenLongNumbers?: boolean
  allowNegatives?: boolean
}

export const formatAddress = (address: string, small?: boolean) => {
  if (address.length <= (small ? 8 : 11)) return address

  const initialSubstring = address.substring(0, small ? 4 : 7)
  // last 4 characters
  const finalSubstring = address.substring(address.length - 4)

  const formattedAddress = initialSubstring + '...' + finalSubstring

  return formattedAddress
}

export const formatPercentage = (
  number?: number | string | null,
  absolute?: boolean,
  noDecimals?: boolean
) => {
  if (number === undefined || number === null) {
    return 'N / A'
  }

  let percentage: number | string = Number(number)

  if (absolute) {
    percentage = Math.abs(percentage)
  }

  percentage = percentage.toFixed(noDecimals ? 0 : 2)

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

export const formatAmount = (value: number | string | null, options?: FormatOptions): string => {
  if (!value && value !== 0) return '-'

  const numberValue = Number(value)

  const decimalPlaces = 2

  if (numberValue < 0.01 && numberValue !== 0) {
    if (!options?.allowNegatives) {
      return '<0.01'
    }

    if (options?.shortenLongNumbers && Math.abs(numberValue) >= 1000) {
      return '-' + abbreviateNumber(Math.abs(numberValue))
    }

    return (
      '-' +
      Math.abs(numberValue)
        .toFixed(decimalPlaces)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    )
  }

  if (options?.shortenLongNumbers && numberValue >= 1000) {
    return abbreviateNumber(numberValue)
  }

  return numberValue.toFixed(decimalPlaces)
}
