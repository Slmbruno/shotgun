import * as hl from "@nktkas/hyperliquid"

const websocketTransport = new hl.WebSocketTransport()
const transport = new hl.HttpTransport()

// TODO: test if they are reinitialized between pages. for hl only it behaves as expected similar to singleton
export const infoClient = new hl.InfoClient({ transport })
export const subscriptionClient = new hl.SubscriptionClient({ transport: websocketTransport })
