export type JupToken = {
  id: string
  name: string
  symbol: string
  icon: string
  decimals: number
  circSupply: number
  totalSupply: number
  tokenProgram: string
  firstPool: {
    id: string
    createdAt: string
  }
  holderCount: number
  audit: {
    mintAuthorityDisabled: boolean
    freezeAuthorityDisabled: boolean
    topHoldersPercentage: number
  }
  organicScore: number
  organicScoreLabel: string
  isVerified: boolean
  cexes: string[]
  tags: string[]
  fdv: number
  mcap: number
  usdPrice: number
  priceBlockId: number
  liquidity: number
  stats5m: {
    priceChange: number
    liquidityChange: number
    volumeChange: number
    buyVolume: number
    sellVolume: number
    buyOrganicVolume: number
    sellOrganicVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numOrganicBuyers: number
    numNetBuyers: number
  }
  stats1h: {
    priceChange: number
    sellVolume: number
    buyOrganicVolume: number
    sellOrganicVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numOrganicBuyers: number
    numNetBuyers: number
  }
  stats6h: {
    priceChange: number
    liquidityChange: number
    volumeChange: number
    buyVolume: number
    sellVolume: number
    buyOrganicVolume: number
    sellOrganicVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numOrganicBuyers: number
    numNetBuyers: number
  }
  stats24h: {
    priceChange: number
    liquidityChange: number
    volumeChange: number
    buyVolume: number
    sellVolume: number
    buyOrganicVolume: number
    sellOrganicVolume: number
    numBuys: number
    numSells: number
    numTraders: number
    numOrganicBuyers: number
    numNetBuyers: number
  }
  ctLikes: 3901
  smartCtLikes: 501
  updatedAt: "2025-06-10T15:39:47.996940809Z"
}
