import * as hl from "@nktkas/hyperliquid"

const websocketTransport = new hl.WebSocketTransport()
export const httpTransport = new hl.HttpTransport()

// TODO: test if they are reinitialized between pages. for hl only it behaves as expected similar to singleton
export const infoClient = new hl.InfoClient({ transport: httpTransport })
export const subscriptionClient = new hl.SubscriptionClient({ transport: websocketTransport })
