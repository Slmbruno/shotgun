import { FilterKey, FilterType, TraderStatsFilter } from "../types"

export type Filter = TraderStatsFilter & {
  isActive: boolean
  symbol?: "%" | "d" | "$" | "h" | "x" | ""
  common?: boolean
}

export type Filters = {
  [key in FilterKey]?: Filter
}

export const FILTER_DEFAULTS: Filters = {
  [FilterKey.FIRST_OPEN_TRADE]: {
    filter: FilterKey.FIRST_OPEN_TRADE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 10,
    symbol: "d",
  },
  [FilterKey.TRADE_COUNT]: {
    filter: FilterKey.TRADE_COUNT,
    type: FilterType.GREATER_THAN,
    isActive: true,
    symbol: "",
    value: 2,
    common: true,
  },
  [FilterKey.AVG_VOLUME]: {
    filter: FilterKey.AVG_VOLUME,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 100,
    symbol: "$",
    common: true,
  },
  [FilterKey.LAST_CLOSED_TRADE]: {
    filter: FilterKey.LAST_CLOSED_TRADE,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 30,
    symbol: "d",
    common: true,
  },
  [FilterKey.ROI]: {
    filter: FilterKey.ROI,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 20,
    symbol: "%",
    common: true,
  },
  [FilterKey.MIN_ROI]: {
    filter: FilterKey.MIN_ROI,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 5,
    symbol: "%",
  },
  [FilterKey.MAX_ROI]: {
    filter: FilterKey.MAX_ROI,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 50,
    symbol: "%",
  },
  [FilterKey.WINS]: {
    filter: FilterKey.WINS,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 5,
    symbol: "",
  },
  [FilterKey.LOSSES]: {
    filter: FilterKey.LOSSES,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 4,
    symbol: "",
  },
  [FilterKey.PROFIT_RATE]: {
    filter: FilterKey.PROFIT_RATE,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 100,
    symbol: "%",
  },
  [FilterKey.WIN_RATE]: {
    filter: FilterKey.WIN_RATE,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 50,
    symbol: "%",
    common: true,
  },
  [FilterKey.ORDER_POS_RATIO]: {
    filter: FilterKey.ORDER_POS_RATIO,
    type: FilterType.LOWER_THAN,
    isActive: false,
    symbol: "",
    value: 5,
  },
  [FilterKey.PNL_RATIO]: {
    filter: FilterKey.PNL_RATIO,
    type: FilterType.GREATER_THAN,
    isActive: false,
    symbol: "",

    value: 1,
  },
  [FilterKey.PROFIT_FACTOR]: {
    filter: FilterKey.PROFIT_FACTOR,
    type: FilterType.GREATER_THAN,
    symbol: "",
    isActive: false,
    value: 1.5,
  },
  [FilterKey.AVG_DURATION]: {
    filter: FilterKey.AVG_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 10,
    symbol: "h",
  },
  [FilterKey.MIN_DURATION]: {
    filter: FilterKey.MIN_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 1,
    symbol: "h",
  },
  [FilterKey.MAX_DURATION]: {
    filter: FilterKey.MAX_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 50,
    symbol: "h",
  },
  [FilterKey.AVG_LEVERAGE]: {
    filter: FilterKey.AVG_LEVERAGE,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 20,
    symbol: "x",
  },
  [FilterKey.MIN_LEVERAGE]: {
    filter: FilterKey.MIN_LEVERAGE,
    type: FilterType.LOWER_THAN,
    isActive: false,
    value: 0,
    symbol: "x",
  },
  [FilterKey.MAX_LEVERAGE]: {
    filter: FilterKey.MAX_LEVERAGE,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: 30,
    symbol: "x",
  },
  [FilterKey.MAX_DRAWDOWN]: {
    filter: FilterKey.MAX_DRAWDOWN,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: -30,
    symbol: "%",
  },
  [FilterKey.MAX_DRAWDOWN_PNL]: {
    filter: FilterKey.MAX_DRAWDOWN_PNL,
    type: FilterType.GREATER_THAN,
    isActive: false,
    value: -100,
    symbol: "$",
  },
}
