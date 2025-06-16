import { useCallback } from "react"

import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useCurrenciesApi from "./useCurrenciesApi"

interface FormatCurrencyOptions {
  withCode?: boolean
  abbreviate?: boolean
  decimals?: number
  precision?: number
}

const useCurrencyFormatter = () => {
  const { id: currencyId, symbol, key } = useAccountStore((s) => s.currency)

  const prefix = symbol ?? ""
  const suffix = symbol ? "" : ` ${key}`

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
    (value?: number | string | null, options?: FormatCurrencyOptions) => {
      if (value === null || value === undefined) return "-- / --"

      const numberValue = switchCurrencies(value)

      const sign = numberValue < 0 ? "-" : ""

      const formattedValue = formatAmount(numberValue, {
        decimals: options?.decimals,
        abbreviate: options?.abbreviate,
        absolute: true,
        precision: options?.precision,
      })

      return sign + prefix + formattedValue + suffix
    },
    [prefix, suffix, switchCurrencies]
  )

  return {
    // formatTokenPrice,
    formatCurrency,
    switchCurrencies,
  }
}

export default useCurrencyFormatter
