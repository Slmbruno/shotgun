export type BlockchainRes = {
  id: number
  jsonrpc: string
  result: {
    context: {
      slot: number
      apiVersion: string
    }
    value: [
      {
        slot: number
        confirmations: number
        status: {
          Ok: null | string
        }
        err: null | string
        confirmationStatus: "confirmed" | "finalized" | "processed"
      },
    ]
  }
}
