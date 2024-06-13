import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../constants/queryKeys'
import { CurrencyKeys } from '../types/currencies'
import { DEFI_KEYS, FIAT_KEYS } from '../constants/currencies'

export interface Currency {
  currency_id: string
  name: string
  denom: CurrencyKeys
  image: string
  price: number
}

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_PATH
export const perpetualsApiBaseUrl = 'https://copy-trading.pulsar.finance'

export type CurrencyData = { [key in CurrencyKeys]: Currency }

type CurrencyType = 'fiat_currencies' | 'defi_currencies'

type APICurrencyModel = { [key in CurrencyType]: CurrencyData }

const useCurrenciesApi = () => {
  return useQuery({
    queryKey: queryKeys.getAllCurrencies,
    queryFn: async () => {
      const res = await fetch(`${apiBaseUrl}/v1/currency/all`)
      const currencies = (await res.json()) as APICurrencyModel

      const fiatCurrencies = currencies['fiat_currencies']
      const defiCurrencies = currencies['defi_currencies']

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
    staleTime: 60000, // 1min stale time so that we don't trigger a network request whenever a new observer comes in
  })
}

export default useCurrenciesApi
