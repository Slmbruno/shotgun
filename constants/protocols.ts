// Ordered specifically to match the order of the UI
export enum ProtocolKeys {
  GMX_V2 = "GMX_V2",
  KWENTA = "KWENTA",
  HTX = "HTX",
  OKX = "OKX",
  DYDX = "DYDX",
  GATE = "GATE",
  BINGX = "BINGX",
  BYBIT = "BYBIT",
  BITGET = "BITGET",
  BITMEX = "BITMEX",
  KRAKEN = "KRAKEN",
  BINANCE = "BINANCE",
  COINBASE = "COINBASE",
  CRYPTO_COM = "CRYPTO.COM",
  VERTEX = "VERTEX",
  COINEX = "COINEX",
  GMX = "GMX",
  DERIBIT = "DERIBIT",
  CME = "CME",
  BITFINEX = "BITFINEX",
}

export const allProtocols = Object.values(ProtocolKeys) as ProtocolKeys[]

export interface ProtocolInfo {
  key: ProtocolKeys
  name: string
  chainName: string
  image: string
  explorer?: string
  noOI?: boolean
  noFR?: boolean
}

export const PROTOCOLS: Record<ProtocolKeys, ProtocolInfo> = {
  [ProtocolKeys.GMX]: {
    key: ProtocolKeys.GMX,
    name: "Gmx",
    chainName: "Arbitrum",
    image: "/protocols/GMX-logo.png",
    explorer: "https://arbiscan.io/tx/",
    noFR: true,
  },
  [ProtocolKeys.GMX_V2]: {
    key: ProtocolKeys.GMX_V2,
    name: "Gmx v2",
    chainName: "Arbitrum",
    image: "/protocols/GMX_V2-logo.png",
    explorer: "https://arbiscan.io/tx/",
  },
  [ProtocolKeys.KWENTA]: {
    key: ProtocolKeys.KWENTA,
    name: "Kwenta",
    chainName: "Optimism",
    image: "/protocols/Kwenta-logo.png",
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  [ProtocolKeys.CME]: {
    key: ProtocolKeys.CME,
    name: "CME",
    chainName: "CME",
    image: "/protocols/CME-logo.png",
    noFR: true,
  },
  [ProtocolKeys.HTX]: {
    key: ProtocolKeys.HTX,
    name: "HTX",
    chainName: "HTX",
    image: "/protocols/HTX-logo.png",
  },
  [ProtocolKeys.OKX]: {
    key: ProtocolKeys.OKX,
    name: "OKX",
    chainName: "OKX",
    image: "/protocols/OKX-logo.png",
  },
  [ProtocolKeys.DYDX]: {
    key: ProtocolKeys.DYDX,
    name: "dYdX",
    chainName: "DYDX",
    image: "/protocols/DYDX-logo.png",
  },
  [ProtocolKeys.GATE]: {
    key: ProtocolKeys.GATE,
    name: "Gate.io",
    chainName: "GATE",
    image: "/protocols/GATE-logo.png",
    noOI: true,
  },
  [ProtocolKeys.BINGX]: {
    key: ProtocolKeys.BINGX,
    name: "BingX",
    chainName: "BINGX",
    image: "/protocols/BINGX-logo.png",
  },
  [ProtocolKeys.BYBIT]: {
    key: ProtocolKeys.BYBIT,
    name: "Bybit",
    chainName: "BYBIT",
    image: "/protocols/BYBIT-logo.png",
  },
  [ProtocolKeys.BITGET]: {
    key: ProtocolKeys.BITGET,
    name: "Bitget",
    chainName: "BITGET",
    image: "/protocols/BITGET-logo.png",
  },
  [ProtocolKeys.BITMEX]: {
    key: ProtocolKeys.BITMEX,
    name: "BitMEX",
    chainName: "BITMEX",
    image: "/protocols/BITMEX-logo.png",
    noFR: true,
  },
  [ProtocolKeys.KRAKEN]: {
    key: ProtocolKeys.KRAKEN,
    name: "Kraken",
    chainName: "KRAKEN",
    image: "/protocols/KRAKEN-logo.png",
  },
  [ProtocolKeys.VERTEX]: {
    key: ProtocolKeys.VERTEX,
    name: "Vertex",
    chainName: "VERTEX",
    image: "/protocols/VERTEX-logo.png",
    noOI: true,
  },
  [ProtocolKeys.BINANCE]: {
    key: ProtocolKeys.BINANCE,
    name: "Binance",
    chainName: "BINANCE",
    image: "/protocols/BINANCE-logo.png",
  },
  [ProtocolKeys.DERIBIT]: {
    key: ProtocolKeys.DERIBIT,
    name: "Deribit",
    chainName: "DERIBIT",
    image: "/protocols/DERIBIT-logo.png",
    noFR: true,
  },
  [ProtocolKeys.COINBASE]: {
    key: ProtocolKeys.COINBASE,
    name: "Coinbase",
    chainName: "COINBASE",
    image: "/protocols/COINBASE-logo.png",
  },
  [ProtocolKeys.CRYPTO_COM]: {
    key: ProtocolKeys.CRYPTO_COM,
    name: "Crypto.com",
    chainName: "CRYPTO_COM",
    image: "/protocols/CRYPTO_COM-logo.png",
  },
  [ProtocolKeys.COINEX]: {
    key: ProtocolKeys.COINEX,
    name: "CoinEx",
    chainName: "COINEX",
    image: "/protocols/COINEX-logo.png",
  },
  [ProtocolKeys.BITFINEX]: {
    key: ProtocolKeys.BITFINEX,
    name: "Bitfinex",
    chainName: "BITFINEX",
    image: "/protocols/BITFINEX-logo.png",
  },
}

export const envEnabledProtocols = process.env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(
  ","
) as ProtocolKeys[]
