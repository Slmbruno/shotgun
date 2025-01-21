import { ChainKeys } from "~/app/traders/[traderAddress]/constants"
import { env } from "~/env"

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

export interface ProtocolInfoBase {
  key: ProtocolKeys
  name: string
  chainName: string
  image: string
  explorer?: string
  noOI?: boolean
  noFR?: boolean
  wallet?: boolean
}

export interface ProtocolInfoWithWallet extends ProtocolInfoBase {
  wallet: true
  urls: {
    help: string
    createApi: string
  }
}

export interface ProtocolInfoWithoutWallet extends ProtocolInfoBase {
  wallet?: false
  urls?: never
}

export type ProtocolInfo = ProtocolInfoWithWallet | ProtocolInfoWithoutWallet

export const PROTOCOLS: Record<ProtocolKeys, ProtocolInfo> = {
  [ProtocolKeys.GMX]: {
    key: ProtocolKeys.GMX,
    name: "Gmx",
    chainName: ChainKeys.ARBITRUM,
    image: "/protocols/GMX_V1-logo.png",
    explorer: "https://arbiscan.io/tx/",
    noFR: true,
  },
  [ProtocolKeys.GMX_V2]: {
    key: ProtocolKeys.GMX_V2,
    name: "Gmx v2",
    chainName: ChainKeys.ARBITRUM,
    image: "/protocols/GMX_V2-logo.png",
    explorer: "https://arbiscan.io/tx/",
  },
  [ProtocolKeys.KWENTA]: {
    key: ProtocolKeys.KWENTA,
    name: "Kwenta",
    chainName: ChainKeys.OPTIMISM,
    image: "/protocols/K-logo.png",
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
    chainName: ChainKeys.OKX,
    image: "/protocols/OKX-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "https://www.okx.com/docs-v5/en/#overview-v5-api-key-creation",
    },
  },
  [ProtocolKeys.DYDX]: {
    key: ProtocolKeys.DYDX,
    name: "dYdX",
    chainName: ChainKeys.DYDX,
    image: "/protocols/DYDX-logo.png",
  },
  [ProtocolKeys.GATE]: {
    key: ProtocolKeys.GATE,
    name: "Gate.io",
    chainName: ChainKeys.GATE,
    image: "/protocols/GATE-logo.png",
    noOI: true,
    wallet: true,
    urls: {
      createApi: "",
      help: "https://support.gate.io/hc/en-us/articles/900000114363-What-are-APIKey-and-APIV4keys-for-",
    },
  },
  [ProtocolKeys.BINGX]: {
    key: ProtocolKeys.BINGX,
    name: "BingX",
    chainName: "BINGX",
    image: "/protocols/BINGX-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "",
    },
  },
  [ProtocolKeys.BYBIT]: {
    key: ProtocolKeys.BYBIT,
    name: "Bybit",
    chainName: ChainKeys.BYBIT,
    image: "/protocols/BYBIT-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "https://www.bybithelp.com/bybitHC_Article?language=en_US&id=000001352",
    },
  },
  [ProtocolKeys.BITGET]: {
    key: ProtocolKeys.BITGET,
    name: "Bitget",
    chainName: "BITGET",
    image: "/protocols/BITGET-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "",
    },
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
    chainName: ChainKeys.KRAKEN,
    image: "/protocols/KRAKEN-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "https://support.kraken.com/hc/en-us/articles/360000919966-How-to-create-an-API-key",
    },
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
    chainName: ChainKeys.BINANCE,
    image: "/protocols/BINANCE-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "https://www.binance.com/en/support/faq/how-to-create-api-360002502072",
    },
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
    chainName: ChainKeys.COINBASE,
    image: "/protocols/COINBASE-logo.png",
    wallet: true,
    urls: {
      createApi: "",
      help: "https://help.coinbase.com/en/exchange/managing-my-account/how-to-create-an-api-key",
    },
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

export const envEnabledProtocols = env.NEXT_PUBLIC_ENABLED_PROTOCOLS.split(",") as ProtocolKeys[]
