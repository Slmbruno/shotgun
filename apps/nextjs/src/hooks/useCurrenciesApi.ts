import { useQuery } from "@tanstack/react-query"

import { DEFI_KEYS, FIAT_KEYS } from "@shotgun/constants/currencies"
import { CurrencyKeys } from "@shotgun/types/currencies"

import { env } from "~/env"
import { queryKeys } from "../constants/queryKeys"

export interface Currency {
  currency_id: string
  name: string
  denom: CurrencyKeys
  image: string
  price: number
}

export const apiBaseUrl = env.NEXT_PUBLIC_API_PATH

export type CurrencyData = Record<CurrencyKeys, Currency>

type CurrencyType = "fiat_currencies" | "defi_currencies"

type APICurrencyModel = Record<CurrencyType, CurrencyData>

const useCurrenciesApi = () => {
  return useQuery({
    queryKey: queryKeys.getAllCurrencies,
    queryFn: async () => {
      const res = await fetch(`${env.NEXT_PUBLIC_PULSAR_API_PATH}/currency/all`)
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
