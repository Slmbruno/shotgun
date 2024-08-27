export enum MarketKeys {
  GMX = 'GMX',
  GMX_V2 = 'GMX_V2',
  KWENTA = 'KWENTA',
}

export interface MarketInfo {
  key: MarketKeys
  name: string
  chainName: string
  image: string
}

export const MARKETS: Record<MarketKeys, MarketInfo> = {
  [MarketKeys.GMX]: {
    key: MarketKeys.GMX,
    name: 'Gmx',
    chainName: 'Arbitrum',
    image: '/markets/GMX-logo.png',
  },
  [MarketKeys.GMX_V2]: {
    key: MarketKeys.GMX_V2,
    name: 'Gmx v2',
    chainName: 'Arbitrum',
    image: '/markets/GMX_V2-logo.png',
  },
  [MarketKeys.KWENTA]: {
    key: MarketKeys.KWENTA,
    name: 'Kwenta',
    chainName: 'Optimism',
    image: '/markets/Kwenta-logo.png',
  },
}

export const envEnabledProtocols = process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(
  ','
) as MarketKeys[]
