import { TradesSortType } from "../_components/OrdersTable"

import { SortDir } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

export const queryKeys = {
  trade: (id: string) => ["trade", id],

  trades: (
    selectedProtocols: ProtocolKeys[],
    isOpen: boolean,
    sortBy: TradesSortType,
    sortDir: SortDir,
    limit: number,
    offset: number,
    tokens: string[]
  ) => ["trades", selectedProtocols, isOpen, sortBy, sortDir, limit, offset, tokens],

  traderTrades: (traderAddress: string, protocol: ProtocolKeys | null) => [
    "traderTrades",
    traderAddress,
    protocol,
  ],

  tradeTimeseries: (tradeId: string) => ["tradeTimeseries", tradeId],
}
