import { Filter, FilterType, TraderStatsFilter } from '../types'

export type TradersFilter = Filter & {
  isActive: boolean
  symbol?: '%' | 'd' | '$' | 'h' | 'x'
}

export type TradersFilters = {
  [key in TraderStatsFilter]?: TradersFilter
}

export const FILTER_DEFAULTS: TradersFilters = {
  [TraderStatsFilter.FIRST_OPEN_TRADE]: {
    filter: TraderStatsFilter.FIRST_OPEN_TRADE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 10,
    symbol: 'd',
  },
  [TraderStatsFilter.TRADE_COUNT]: {
    filter: TraderStatsFilter.TRADE_COUNT,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 2,
  },
  [TraderStatsFilter.AVG_VOLUME]: {
    filter: TraderStatsFilter.AVG_VOLUME,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 100,
    symbol: '$',
  },
  [TraderStatsFilter.ROI]: {
    filter: TraderStatsFilter.ROI,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 20,
    symbol: '%',
  },
  [TraderStatsFilter.MIN_ROI]: {
    filter: TraderStatsFilter.MIN_ROI,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 5,
    symbol: '%',
  },
  [TraderStatsFilter.MAX_ROI]: {
    filter: TraderStatsFilter.MAX_ROI,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 50,
    symbol: '%',
  },
  [TraderStatsFilter.WINS]: {
    filter: TraderStatsFilter.WINS,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 5,
  },
  [TraderStatsFilter.LOSSES]: {
    filter: TraderStatsFilter.LOSSES,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 4,
  },
  [TraderStatsFilter.PROFIT_RATE]: {
    filter: TraderStatsFilter.PROFIT_RATE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 100,
    symbol: '%',
  },
  [TraderStatsFilter.WIN_RATE]: {
    filter: TraderStatsFilter.WIN_RATE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 50,
    symbol: '%',
  },
  [TraderStatsFilter.ORDER_POS_RATIO]: {
    filter: TraderStatsFilter.ORDER_POS_RATIO,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 5,
  },
  [TraderStatsFilter.PNL_RATIO]: {
    filter: TraderStatsFilter.PNL_RATIO,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 1,
  },
  [TraderStatsFilter.PROFIT_FACTOR]: {
    filter: TraderStatsFilter.PROFIT_FACTOR,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 1.5,
  },
  [TraderStatsFilter.AVG_DURATION]: {
    filter: TraderStatsFilter.AVG_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 10,
    symbol: 'h',
  },
  [TraderStatsFilter.MIN_DURATION]: {
    filter: TraderStatsFilter.MIN_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 1,
    symbol: 'h',
  },
  [TraderStatsFilter.MAX_DURATION]: {
    filter: TraderStatsFilter.MAX_DURATION,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 50,
    symbol: 'h',
  },
  [TraderStatsFilter.AVG_LEVERAGE]: {
    filter: TraderStatsFilter.AVG_LEVERAGE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 20,
    symbol: 'x',
  },
  [TraderStatsFilter.MIN_LEVERAGE]: {
    filter: TraderStatsFilter.MIN_LEVERAGE,
    type: FilterType.LOWER_THAN,
    isActive: true,
    value: 0,
    symbol: 'x',
  },
  [TraderStatsFilter.MAX_LEVERAGE]: {
    filter: TraderStatsFilter.MAX_LEVERAGE,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: 30,
    symbol: 'x',
  },
  [TraderStatsFilter.MAX_DRAWDOWN]: {
    filter: TraderStatsFilter.MAX_DRAWDOWN,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: -30,
    symbol: '%',
  },
  [TraderStatsFilter.MAX_DRAWDOWN_PNL]: {
    filter: TraderStatsFilter.MAX_DRAWDOWN_PNL,
    type: FilterType.GREATER_THAN,
    isActive: true,
    value: -100,
    symbol: '$',
  },
}
