import { MarketKeys } from '../../../constants/markets'

export type TableData = {
  image: string
  denom: string
  stats: { [key in MarketKeys]: { percentage: number | null } }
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
        [MarketKeys.GMX]: { percentage: -54.23 },
        [MarketKeys.GMX_V2]: { percentage: +12.23 },
        [MarketKeys.KWENTA]: { percentage: -4.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'ETH',
      stats: {
        [MarketKeys.GMX]: { percentage: +45.23 },
        [MarketKeys.GMX_V2]: { percentage: -28.23 },
        [MarketKeys.KWENTA]: { percentage: -4.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'BNB',
      stats: {
        [MarketKeys.GMX]: { percentage: +4.23 },
        [MarketKeys.GMX_V2]: { percentage: -13.23 },
        [MarketKeys.KWENTA]: { percentage: null },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'SOL',
      stats: {
        [MarketKeys.GMX]: { percentage: -4.23 },
        [MarketKeys.GMX_V2]: { percentage: +40.23 },
        [MarketKeys.KWENTA]: { percentage: -21.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'MATIC',
      stats: {
        [MarketKeys.GMX]: { percentage: +4.23 },
        [MarketKeys.GMX_V2]: { percentage: -4.23 },
        [MarketKeys.KWENTA]: { percentage: -13.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'AVAX',
      stats: {
        [MarketKeys.GMX]: { percentage: -40.23 },
        [MarketKeys.GMX_V2]: { percentage: -4.23 },
        [MarketKeys.KWENTA]: { percentage: +4.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
    {
      image: '',
      denom: 'ARB',
      stats: {
        [MarketKeys.GMX]: { percentage: -4.23 },
        [MarketKeys.GMX_V2]: { percentage: null },
        [MarketKeys.KWENTA]: { percentage: -24.23 },
        [MarketKeys.DYDX]: { percentage: -4.23 },
      },
    },
  ],
  total: 82,
}
