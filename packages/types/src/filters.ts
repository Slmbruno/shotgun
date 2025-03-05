import { PerpsFilterKey } from "./perps"
import { SpotFilterKey } from "./spot"

export enum FILTER_SYMBOL {
  DAY = "d",
  HOUR = "h",
  DOLLAR = "$",
  PERCENTAGE = "%",
  MULTIPLIER = "x",
  NUMBER = "",
}

export enum FilterType {
  GREATER_THAN = "GT",
  GREATER_THAN_EQUALS = "GTE",
  LOWER_THAN = "LT",
  LOWER_THAN_EQUALS = "LTE",
}

export type Filter<T extends PerpsFilterKey | SpotFilterKey> = {
  filter: T
  type: FilterType
  value: number
  isActive?: boolean
  symbol: FILTER_SYMBOL
  common?: boolean
}

export type Filters<T extends PerpsFilterKey | SpotFilterKey> = Partial<Record<T, Filter<T>>>
