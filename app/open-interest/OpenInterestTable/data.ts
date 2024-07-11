import { MarketKeys } from '../../../constants/markets'

export type TableData = {
  image: string
  denom: string
  stats: { [key in MarketKeys]: { value: number; percentage: number } }
}

type ApiResponse = {
  data: TableData[]
  total: number
}

export const mockData: ApiResponse = {
  data: [
    {
      image: '',
      denom: 'BTC',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: -54.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: +12.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'ETH',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: +45.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: -28.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'BNB',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: +4.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: -13.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: +14.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'SOL',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: +40.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: -21.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'MATIC',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: +4.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: -13.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'AVAX',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: -40.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: +4.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'ARB',
      stats: {
        [MarketKeys.GMX]: { value: 92340000, percentage: -4.23 },
        [MarketKeys.GMX_V2]: { value: 92340000, percentage: +34.23 },
        [MarketKeys.KWENTA]: { value: 92340000, percentage: -24.23 },
        [MarketKeys.DYDX]: { value: 92340000, percentage: -4.23 },
      },
    },
  ],
  total: 82,
}
