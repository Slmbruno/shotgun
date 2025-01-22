import { CurrencyKeys } from "@shotgun/types/currencies"

interface CurrencyBaseInfo {
  key: CurrencyKeys
  image: string
}

interface CurrencyFiatInfo extends CurrencyBaseInfo {
  symbol: string
}

export const FIAT_CURRENCIES: Partial<Record<CurrencyKeys, CurrencyFiatInfo>> = {
  [CurrencyKeys.AUD]: {
    key: CurrencyKeys.AUD,
    symbol: "$",
    image: `/currencies/${CurrencyKeys.AUD}.png`,
  },
  [CurrencyKeys.BRL]: {
    key: CurrencyKeys.BRL,
    symbol: "R$",
    image: `/currencies/${CurrencyKeys.BRL}.png`,
  },
  [CurrencyKeys.CAD]: {
    key: CurrencyKeys.CAD,
    symbol: "C$",
    image: `/currencies/${CurrencyKeys.CAD}.png`,
  },
  [CurrencyKeys.CHF]: {
    key: CurrencyKeys.CHF,
    symbol: "₣",
    image: `/currencies/${CurrencyKeys.CHF}.png`,
  },
  [CurrencyKeys.CNY]: {
    key: CurrencyKeys.CNY,
    symbol: "¥",
    image: `/currencies/${CurrencyKeys.CNY}.png`,
  },
  [CurrencyKeys.EUR]: {
    key: CurrencyKeys.EUR,
    symbol: "€",
    image: `/currencies/${CurrencyKeys.EUR}.png`,
  },
  [CurrencyKeys.GBP]: {
    key: CurrencyKeys.GBP,
    symbol: "£",
    image: `/currencies/${CurrencyKeys.GBP}.png`,
  },
  [CurrencyKeys.HKD]: {
    key: CurrencyKeys.HKD,
    symbol: "HK$",
    image: `/currencies/${CurrencyKeys.HKD}.png`,
  },
  [CurrencyKeys.INR]: {
    key: CurrencyKeys.INR,
    symbol: "₹",
    image: "/currencies/INR.png",
  },
  // [CurrencyKeys.JPY]: {
  //   key: CurrencyKeys.JPY,
  //   symbol: '¥',
  //   image: '/currencies/JPY.png',
  // },
  // [CurrencyKeys.KRW]: {
  //   key: CurrencyKeys.KRW,
  //   symbol: '₩',
  //   image: '/currencies/KRW.png',
  // },
  [CurrencyKeys.MXN]: {
    key: CurrencyKeys.MXN,
    symbol: "$",
    image: `/currencies/${CurrencyKeys.MXN}.png`,
  },
  [CurrencyKeys.NOK]: {
    key: CurrencyKeys.NOK,
    symbol: "kr$",
    image: `/currencies/${CurrencyKeys.NOK}.png`,
  },
  [CurrencyKeys.RUB]: {
    key: CurrencyKeys.RUB,
    symbol: "₽",
    image: `/currencies/${CurrencyKeys.RUB}.png`,
  },
  [CurrencyKeys.SEK]: {
    key: CurrencyKeys.SEK,
    symbol: "kr",
    image: `/currencies/${CurrencyKeys.SEK}.png`,
  },
  [CurrencyKeys.SGD]: {
    key: CurrencyKeys.SGD,
    symbol: "S$",
    image: `/currencies/${CurrencyKeys.SGD}.png`,
  },
  [CurrencyKeys.TRY]: {
    key: CurrencyKeys.TRY,
    symbol: "₺",
    image: `/currencies/${CurrencyKeys.TRY}.png`,
  },
  [CurrencyKeys.USD]: {
    key: CurrencyKeys.USD,
    symbol: "$",
    image: `/currencies/${CurrencyKeys.USD}.png`,
  },
}

export const CURRENCIES: Partial<Record<CurrencyKeys, CurrencyFiatInfo | CurrencyBaseInfo>> = {
  [CurrencyKeys.ADA]: {
    key: CurrencyKeys.ADA,
    image: `/chains/Cardano-logo.png`,
  },
  [CurrencyKeys.ATOM]: {
    key: CurrencyKeys.ATOM,
    image: `/chains/Cosmos-logo.png`,
  },
  [CurrencyKeys.BNB]: {
    key: CurrencyKeys.BNB,
    image: `/chains/BSC-logo.png`,
  },
  [CurrencyKeys.BTC]: {
    key: CurrencyKeys.BTC,
    image: `/chains/Bitcoin-logo.png`,
  },
  [CurrencyKeys.ETH]: {
    key: CurrencyKeys.ETH,
    image: `/chains/Ethereum-logo.png`,
  },
  [CurrencyKeys.KUJI]: {
    key: CurrencyKeys.KUJI,
    image: `/chains/Kujira-logo.png`,
  },
  [CurrencyKeys.NEAR]: {
    key: CurrencyKeys.NEAR,
    image: `/chains/Near-logo.png`,
  },
  [CurrencyKeys.OSMO]: {
    key: CurrencyKeys.OSMO,
    image: `/chains/Osmosis-logo.png`,
  },
  [CurrencyKeys.SOL]: {
    key: CurrencyKeys.SOL,
    image: `/chains/Solana-logo.png`,
  },
  [CurrencyKeys.TRX]: {
    key: CurrencyKeys.TRX,
    image: `/chains/Tron-logo.png`,
  },

  ...FIAT_CURRENCIES,
}

export const FIAT_KEYS = [
  CurrencyKeys.AUD,
  CurrencyKeys.BRL,
  CurrencyKeys.CAD,
  CurrencyKeys.CHF,
  CurrencyKeys.CNY,
  CurrencyKeys.EUR,
  CurrencyKeys.GBP,
  CurrencyKeys.HKD,
  CurrencyKeys.MXN,
  CurrencyKeys.NOK,
  CurrencyKeys.RUB,
  CurrencyKeys.INR,
  CurrencyKeys.SEK,
  CurrencyKeys.SGD,
  CurrencyKeys.TRY,
  CurrencyKeys.USD,
]

export const DEFI_KEYS = [
  CurrencyKeys.BTC,
  CurrencyKeys.ETH,
  CurrencyKeys.BNB,
  CurrencyKeys.ADA,
  CurrencyKeys.SOL,
  CurrencyKeys.TRX,
  CurrencyKeys.NEAR,
  CurrencyKeys.ATOM,
  CurrencyKeys.OSMO,
  CurrencyKeys.KUJI,
]
