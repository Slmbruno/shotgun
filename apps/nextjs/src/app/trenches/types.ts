export type Gem = {
  id: string
  chain: string
  dex: string
  type: string
  baseAsset: {
    id: string
    name: string
    symbol: string
    icon: string
    decimals: number
    twitter?: string
    telegram?: string
    website?: string
    dev: string
    usdPrice: number
    nativePrice: number
    poolAmount: number
    circSupply: number
    totalSupply: number
    fdv: number
    mcap: number
    launchpad: string
    tokenProgram: string
    devMintCount: number
  }
  quoteAsset: {
    id: string
    symbol: string
    decimals: number
    poolAmount: number
  }
  audit: {
    mintAuthorityDisabled: true
    freezeAuthorityDisabled: true
    topHoldersPercentage: number
    lpBurnedPercentage: number
  }
  createdAt: string
  liquidity: number
  stats5m: {
    priceChange: number
    buyVolume: number
    sellVolume: number
    numBuys?: number
    numSells?: number
    numTraders: number
    numBuyers: number
    numSellers: number
  }
  stats1h: {
    priceChange: number
    buyVolume: number
    sellVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numBuyers: number
    numSellers: number
  }
  stats6h: {
    priceChange: number
    buyVolume: number
    sellVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numBuyers: number
    numSellers: number
  }
  stats24h: {
    priceChange: number
    buyVolume: number
    sellVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numBuyers: number
    numSellers: number
  }
  bondingCurve: number
  updatedAt: string
}
