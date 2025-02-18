import { ProtocolKeys } from "./protocols"

export type Wallet = {
  apiKey: string
  protocolKey: ProtocolKeys
  createdAt: number
  address: string
  name?: string
  custodial?: boolean
}
