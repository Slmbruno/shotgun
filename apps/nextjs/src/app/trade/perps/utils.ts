import * as hl from "@nktkas/hyperliquid"

const websocketTransport = new hl.WebSocketTransport()
export const httpTransport = new hl.HttpTransport()

// TODO: test if they are reinitialized between pages. for hl only it behaves as expected similar to singleton
export const infoClient = new hl.InfoClient({ transport: httpTransport })
export const subscriptionClient = new hl.SubscriptionClient({ transport: websocketTransport })

export const getAssetLogoHyperliquid = (name: string) => {
  return `https://app.hyperliquid.xyz/coins/${name}.svg`
}

// https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/tick-and-lot-size#perp-price-examples
// formatters bellow are based on these docs
// TODO: requires proper testing still
const MAX_DECIMALS = 6
const MAX_PRECISION = 5

export const BUILDER_ADDRESS = "0x620359A55371b8DD6a34362FE717150b9796E759" as `0x${string}`
export const BUILDER_FEES = {
  b: BUILDER_ADDRESS,
  f: 100, // 0.1% (Builder fee in 0.1bps (1 = 0.001%) => seems like docs are wrong)
}

export const formatHyperliquidPrice = (value: number, szDecimals: number) => {
  const maxDecimalPlaces = value >= 10_000 ? 0 : MAX_DECIMALS - szDecimals

  const parsedValue = Number(value.toFixed(maxDecimalPlaces))

  // parseFloat is used to remove trailing 0s after decimal
  return String(parseFloat(parsedValue.toPrecision(MAX_PRECISION)))
}

export const formatHyperliquidSize = (value: number, szDecimals: number) => {
  // parseFloat is used to remove trailing 0s after decimal
  return String(parseFloat(value.toFixed(szDecimals)))
}
