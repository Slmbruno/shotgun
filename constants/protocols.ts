export enum ProtocolKeys {
  GMX = 'GMX',
  GMX_V2 = 'GMX_V2',
  KWENTA = 'KWENTA',
}

export enum ExternalProtocolKeys {
  CME = 'CME',
  HTX = 'HTX',
  OKX = 'OKX',
  DYDX = 'DYDX',
  GATE = 'GATE',
  BINGX = 'BINGX',
  BYBIT = 'BYBIT',
  BITGET = 'BITGET',
  BITMEX = 'BITMEX',
  COINEX = 'COINEX',
  KRAKEN = 'KRAKEN',
  VERTEX = 'VERTEX',
  BINANCE = 'BINANCE',
  DERIBIT = 'DERIBIT',
  BITFINEX = 'BITFINEX',
  COINBASE = 'COINBASE',
  CRYPTO_COM = 'CRYPTO.COM',
}

export interface ProtocolInfo {
  key: ProtocolKeys
  name: string
  chainName: string
  image: string
  explorer: string
}

export const PROTOCOLS: Record<ProtocolKeys, ProtocolInfo> = {
  [ProtocolKeys.GMX]: {
    key: ProtocolKeys.GMX,
    name: 'Gmx',
    chainName: 'Arbitrum',
    image: '/protocols/GMX-logo.png',
    explorer: 'https://arbiscan.io/tx/',
  },
  [ProtocolKeys.GMX_V2]: {
    key: ProtocolKeys.GMX_V2,
    name: 'Gmx v2',
    chainName: 'Arbitrum',
    image: '/protocols/GMX_V2-logo.png',
    explorer: 'https://arbiscan.io/tx/',
  },
  [ProtocolKeys.KWENTA]: {
    key: ProtocolKeys.KWENTA,
    name: 'Kwenta',
    chainName: 'Optimism',
    image: '/protocols/Kwenta-logo.png',
    explorer: 'https://optimistic.etherscan.io/tx/',
  },
}

export const envEnabledProtocols = process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(
  ','
) as ProtocolKeys[]
