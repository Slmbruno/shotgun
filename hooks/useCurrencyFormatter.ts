import { useCallback } from "react"

import { CurrencyKeys } from "../types/currencies"
import { formatAmount } from "../utils/format"
import useCurrenciesApi from "./useCurrenciesApi"

interface FormatCurrencyOptions {
  withCode?: boolean
  abbreviate?: boolean
  decimalPlaces?: number
  precision?: number
}

const useCurrencyFormatter = () => {
  const {
    id: currencyId,
    symbol,
    key,
  } = {
    id: null,
    key: CurrencyKeys.USD,
    symbol: "$",
  }

  const prefix = symbol ? symbol : ""
  const sufix = symbol ? "" : ` ${key}`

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

  const formatCurrency = useCallback(
    (value: number | string | null, options?: FormatCurrencyOptions) => {
      if (value === null) return "No price"

      const numberValue = switchCurrencies(value)

      const sign = numberValue < 0 ? "-" : ""

      const formattedValue = formatAmount(numberValue, {
        decimals: options?.decimalPlaces,
        abbreviate: options?.abbreviate,
        absolute: true,
        precision: options?.precision,
      })

      return sign + prefix + formattedValue + sufix
    },
    [prefix, sufix, switchCurrencies]
  )

  return {
    // formatTokenPrice,
    formatCurrency,
    switchCurrencies,
  }
}

export default useCurrencyFormatter
