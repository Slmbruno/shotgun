import { useQuery } from "@tanstack/react-query"

import { DEFI_KEYS, FIAT_KEYS } from "@shotgun/constants/currencies"
import { Currency, CurrencyKeys } from "@shotgun/types/currencies"

type CurrencyType = "fiat_currencies" | "defi_currencies"
type CurrencyData = Record<CurrencyKeys, Currency>

type APICurrencyModel = Record<CurrencyType, CurrencyData>

const useCurrenciesApi = () => {
  return useQuery({
    queryKey: ["getAllCurrencies"],
    queryFn: async () => {
      // Use custom currency API URL if provided, otherwise fall back to Pulsar API
      const currencyApiUrl =
        (typeof window !== "undefined" && (window as any).__CURRENCY_API_URL__) ||
        (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_CURRENCY_API_URL) ||
        (typeof process !== "undefined" && process.env?.EXPO_PUBLIC_CURRENCY_API_URL) ||
        "https://api.pulsar.finance/v1/currency/all"

      const res = await fetch(currencyApiUrl)
      const currencies = (await res.json()) as APICurrencyModel

      const fiatCurrencies = currencies.fiat_currencies
      const defiCurrencies = currencies.defi_currencies

      const filteredFiatCurrencies = Object.keys(fiatCurrencies).reduce((acc, entry) => {
        const key = entry as CurrencyKeys

        if (!FIAT_KEYS.includes(key)) {
          return { ...acc }
        }

        return { ...acc, [key]: fiatCurrencies[key] }
      }, {} as CurrencyData)

      const filteredDefiCurrencies = Object.keys(defiCurrencies).reduce((acc, entry) => {
        const key = entry as CurrencyKeys

        if (!DEFI_KEYS.includes(key)) {
          return { ...acc }
        }

        return { ...acc, [key]: defiCurrencies[key] }
      }, {} as CurrencyData)

      return {
        fiatCurrencies: filteredFiatCurrencies,
        defiCurrencies: filteredDefiCurrencies,
      }
    },
    staleTime: Infinity,
  })
}

export default useCurrenciesApi
