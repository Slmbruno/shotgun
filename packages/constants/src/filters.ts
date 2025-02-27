import { FilterKey, FilterType, TraderStatsFilter } from "@shotgun/types"

enum FILTER_SYMBOL {
  DAY = "d",
  HOUR = "h",
  DOLLAR = "$",
  PERCENTAGE = "%",
  MULTIPLIER = "x",
  NUMBER = "",
}

//TODO: types moved to @shotgun/types
export type Filter = TraderStatsFilter & {
  isActive?: boolean
  symbol: FILTER_SYMBOL
  common?: boolean
}

export type Filters = Partial<Record<FilterKey, Filter>>

export const PERPS_FILTERS_DEFAULTS: Filters = {
  [FilterKey.FIRST_OPEN_TRADE]: {
    filter: FilterKey.FIRST_OPEN_TRADE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 10,
    symbol: FILTER_SYMBOL.DAY,
  },
  [FilterKey.TRADE_COUNT]: {
    filter: FilterKey.TRADE_COUNT,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    symbol: FILTER_SYMBOL.NUMBER,
    value: 2,
    common: true,
  },
  [FilterKey.WIN_RATE]: {
    filter: FilterKey.WIN_RATE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 50,
    symbol: FILTER_SYMBOL.PERCENTAGE,
    common: true,
  },
  [FilterKey.PNL]: {
    filter: FilterKey.PNL,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 1000,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },
  [FilterKey.AVG_VOLUME]: {
    filter: FilterKey.AVG_VOLUME,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 100,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },
  [FilterKey.LAST_CLOSED_TRADE]: {
    filter: FilterKey.LAST_CLOSED_TRADE,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 30,
    symbol: FILTER_SYMBOL.DAY,
    common: true,
  },
  [FilterKey.ROI]: {
    filter: FilterKey.ROI,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 20,
    symbol: FILTER_SYMBOL.PERCENTAGE,
    common: true,
  },
  [FilterKey.WINS]: {
    filter: FilterKey.WINS,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 5,
    symbol: FILTER_SYMBOL.NUMBER,
  },
  [FilterKey.LOSSES]: {
    filter: FilterKey.LOSSES,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 4,
    symbol: FILTER_SYMBOL.NUMBER,
  },
  [FilterKey.PROFIT_RATE]: {
    filter: FilterKey.PROFIT_RATE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 100,
    symbol: FILTER_SYMBOL.PERCENTAGE,
  },
  [FilterKey.AVG_LEVERAGE]: {
    filter: FilterKey.AVG_LEVERAGE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 20,
    symbol: FILTER_SYMBOL.MULTIPLIER,
  },
}

export const SPOT_FILTERS_DEFAULTS: Filters = {
  [FilterKey.FIRST_OPEN_TRADE]: {
    filter: FilterKey.FIRST_OPEN_TRADE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 10,
    symbol: FILTER_SYMBOL.DAY,
  },
  [FilterKey.TRADE_COUNT]: {
    filter: FilterKey.TRADE_COUNT,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    symbol: FILTER_SYMBOL.NUMBER,
    value: 2,
    common: false,
  },
  [FilterKey.WIN_RATE]: {
    filter: FilterKey.WIN_RATE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 50,
    symbol: FILTER_SYMBOL.PERCENTAGE,
  },
  [FilterKey.PNL]: {
    filter: FilterKey.PNL,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 1000,
    symbol: FILTER_SYMBOL.DOLLAR,
  },
  [FilterKey.AVG_VOLUME]: {
    filter: FilterKey.AVG_VOLUME,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 100,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },
  [FilterKey.LAST_CLOSED_TRADE]: {
    filter: FilterKey.LAST_CLOSED_TRADE,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 30,
    symbol: FILTER_SYMBOL.DAY,
    common: true,
  },
  [FilterKey.ROI]: {
    filter: FilterKey.ROI,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 20,
    symbol: FILTER_SYMBOL.PERCENTAGE,
  },
}
