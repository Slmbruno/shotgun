import { useCallback } from 'react'

import useCurrenciesApi from './useCurrenciesApi'

import { CurrencyKeys } from '../types/currencies'
import { abbreviateNumber } from '../utils/format'

interface FormatCurrencyOptions {
  withCode?: boolean
  allowNegatives?: boolean
  shortenLongNumbers?: boolean
  decimalPlaces?: number
}

const useCurrencyFormat = () => {
  const {
    id: currencyId,
    symbol,
    key,
  } = {
    id: null,
    key: CurrencyKeys.USD,
    symbol: '$',
  }

  const prefix = symbol ? symbol : ''
  const sufix = symbol ? '' : ` ${key}`

  const { data } = useCurrenciesApi()

  const currencyMultiplier = symbol ? data?.fiatCurrencies[key] : data?.defiCurrencies[key]

  const switchCurrencies = useCallback(
    (value: number | string, to?: string) => {
      const balance = Number(value)

      if (to && currencyMultiplier) {
        return balance / currencyMultiplier.price
      }

      return currencyId && currencyMultiplier ? balance * currencyMultiplier.price : balance
    },
    [currencyId, currencyMultiplier]
  )

  const formatTokenPrice = useCallback(
    (value: number | null) => {
      if (value === null) return 'No price'

      const numberValue = switchCurrencies(value)

      let decimalPlaces = 2

      if (numberValue === 0) {
        return `${prefix}${numberValue.toFixed(2)}${sufix}`
      }

      // breakpoint on 1.2 to offset stablecoins
      if (numberValue < 1.2) {
        decimalPlaces = 4
      }

      //when the number is below 4 decimal display <
      if (numberValue < 0.0001)
        return `<${prefix}${numberValue
          .toFixed(decimalPlaces - 1)
          .replace(/\d(?=(\d{3})+\.)/g, '$&,')}1${sufix}`

      return `${prefix}${numberValue
        .toFixed(decimalPlaces)
        .replace(/\d(?=(\d{3})+\.)/g, '$&,')}${sufix}`
    },
    [prefix, sufix, switchCurrencies]
  )

  const formatCurrency = useCallback(
    (value: number | string | null, options?: FormatCurrencyOptions) => {
      if (value === null) return 'No price'

      let decimalPlaces = 2

      if (options?.decimalPlaces !== undefined) {
        decimalPlaces = options.decimalPlaces
      }

      const numberValue = switchCurrencies(value)

      let sign = ''
      let formattedValue = ''

      if (numberValue < 0) {
        sign = '-'

        return `${sign}${prefix}${Math.abs(numberValue)
          .toFixed(decimalPlaces)
          .replace(/\d(?=(\d{3})+(?!\d))/g, '$&,')}${sufix}`
      }

      if (options?.shortenLongNumbers && numberValue >= 1000) {
        formattedValue = abbreviateNumber(numberValue)
      } else {
        formattedValue = numberValue.toFixed(decimalPlaces).replace(/\d(?=(\d{3})+(?!\d))/g, '$&,')
      }

      if (options?.withCode) {
        return `${sign}${formattedValue} ${key}`
      }

      return `${sign}${prefix}${formattedValue}${sufix}`
    },
    [key, prefix, sufix, switchCurrencies]
  )

  return {
    formatTokenPrice,
    formatCurrency,
    switchCurrencies,
  }
}

export default useCurrencyFormat
