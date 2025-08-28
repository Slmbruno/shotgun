export type ActionSettings = {
    gas_price?: number
    gas_limit?: number
    // SOLANA specific settings:
    blockhash?: string
    use_jito?: boolean
    jito_bribe?: number
    use_tpu_client: boolean
    // EVM specific settings:
    use_flashbots: boolean
    flashbots_bribe?: number
}