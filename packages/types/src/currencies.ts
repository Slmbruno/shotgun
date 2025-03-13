export enum CurrencyKeys {
  //FIAT
  AUD = "AUD",
  BRL = "BRL",
  CAD = "CAD",
  CHF = "CHF",
  CNY = "CNY",
  EUR = "EUR",
  GBP = "GBP",
  HKD = "HKD",
  MXN = "MXN",
  NOK = "NOK",
  RUB = "RUB",
  INR = "INR",
  SEK = "SEK",
  SGD = "SGD",
  TRY = "TRY",
  USD = "USD",

  //DEFI
  BTC = "BTC",
  ETH = "ETH",
  BNB = "BNB",
  NEAR = "NEAR",
  ADA = "ADA",
  TRX = "TRX",
  SOL = "SOL",
  ATOM = "ATOM",
  KUJI = "KUJI",
  OSMO = "OSMO",
}

export type Currency = {
  currency_id: string
  name: string
  denom: CurrencyKeys
  image: string
  price: number
}
