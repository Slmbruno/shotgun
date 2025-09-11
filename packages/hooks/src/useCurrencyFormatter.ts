import { useCallback } from "react"

import { formatAmount, formatSmartNumber } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useCurrenciesApi from "./useCurrenciesApi"

interface SignedOption {
  signed?: boolean
}

interface FormatCurrencyOptions {
  abbreviate?: boolean
  decimals?: number
  signed?: boolean
  precision?: number
}

const defaultFormatOptions = {
  absolute: true,
  signed: false,
}

const emptyValue = "-- / --"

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

  const formatDefault = useCallback(
    (value?: number | string | null | undefined, signed?: SignedOption) => {
      if (value === null || value === undefined) return emptyValue

      const numberValue = Number(value)
      const sign = numberValue < 0 ? "-" : signed?.signed ? "+" : ""

      const formattedValue = formatSmartNumber(numberValue)

      return sign + formattedValue
    },
    []
  )

  const formatCurrencyDefault = useCallback(
    (value?: number | string | null | undefined, signed?: SignedOption) => {
      if (value === null || value === undefined) return emptyValue

      const numberValue = switchCurrencies(value)
      const sign = numberValue < 0 ? "-" : signed?.signed ? "+" : ""

      const formattedValue = formatSmartNumber(numberValue)

      return sign + prefix + formattedValue + suffix
    },
    [prefix, suffix, switchCurrencies]
  )

  const formatCurrency = useCallback(
    (value?: number | string | null | undefined, options?: FormatCurrencyOptions) => {
      try {
        return formatCurrencyDefault(value, { signed: options?.signed })
      } catch {
        console.log(`Formatting error, value: ${value}`)
      }

      if (value === null || value === undefined) return emptyValue

      const numberValue = switchCurrencies(value)

      const sign = numberValue < 0 ? "-" : options?.signed ? "+" : ""

      const formattedValue = formatAmount(numberValue, {
        ...options,
        ...defaultFormatOptions,
      })

      return sign + prefix + formattedValue + suffix
    },
    [prefix, suffix, switchCurrencies, formatCurrencyDefault]
  )

  return {
    formatDefault,
    formatCurrencyDefault,
    formatCurrency,
    switchCurrencies,
  }
}

export default useCurrencyFormatter
