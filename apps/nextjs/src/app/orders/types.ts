import { ActionSettings } from "../general/types"

export enum OrderType {
    BUY = "BUY",
    SELL = "SELL",
}


export enum OrderStatus {
    PENDING = "PENDING",
    EXECUTED = "EXECUTED",
}

export type LimitOrder = {
    order_id: string
    wallet_address: string
    from_token: string
    to_token: string
    amount: string
    target_price: string
    start_price: string
    order_type: OrderType
    order_status: OrderStatus
    auto_fee: boolean
    auto_bribe: boolean
    max_slippage_decimal: number
    action_settings: ActionSettings
    created_timestamp: number
    executed_tx_hash?: string
}


