import { ChainKeys } from "./chains"

export enum SpotProtocolKeys {
  SOLANA = "SOLANA",
}

export enum PerpsProtocolKeys {
  GMX_V2 = "GMX_V2",
  KWENTA = "KWENTA",
  HTX = "HTX",
  OKX = "OKX",
  DYDX = "DYDX",
  GATE = "GATE.IO",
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
  HYPERLIQUID = "HYPERLIQUID",
}

export type ProtocolKeys = PerpsProtocolKeys | SpotProtocolKeys

export type ProtocolWalletInfo =
  | {
      wallet: true
      urls: {
        help: string
        createApi: string
      }
    }
  | {
      wallet?: false
      urls?: never
    }

export type ProtocolInfoBase = {
  name: string
  chain: ChainKeys
  chainName: string
  image: string
  explorer?: string
  wallet?: boolean
} & ProtocolWalletInfo

export type PerpsProtocolInfo = {
  key: PerpsProtocolKeys
  noOI?: boolean
  noFR?: boolean
} & ProtocolInfoBase

export type SpotProtocolInfo = {
  key: SpotProtocolKeys
  noOI?: never //TODO: check
  noFR?: never
} & ProtocolInfoBase

export type ProtocolInfo = PerpsProtocolInfo | SpotProtocolInfo
