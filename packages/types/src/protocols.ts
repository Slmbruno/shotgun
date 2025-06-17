import { ChainKeys } from "./chains"

export enum ProtocolKeys {
  GMX_V2 = "GMX_V2",
  KWENTA = "KWENTA",
  SOLANA = "SOLANA",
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

export type ProtocolInfoBase = {
  key: ProtocolKeys
  name: string
  chain: ChainKeys
  chainName: string
  image: string
  explorer?: string
  noOI?: boolean
  noFR?: boolean
  wallet?: boolean
}

export type ProtocolInfoWithWallet = {
  wallet: true
  urls: {
    help: string
    createApi: string
  }
} & ProtocolInfoBase

export type ProtocolInfoWithoutWallet = {
  wallet?: false
  urls?: never
} & ProtocolInfoBase

export type ProtocolInfo = ProtocolInfoWithWallet | ProtocolInfoWithoutWallet
