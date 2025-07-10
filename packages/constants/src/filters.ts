import { FILTER_SYMBOL, Filters, FilterType } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"

export const filterTypeLabelMap = {
  [FilterType.GREATER_THAN]: ">",
  [FilterType.GREATER_THAN_EQUALS]: "≥",
  [FilterType.LOWER_THAN]: "<",
  [FilterType.LOWER_THAN_EQUALS]: "≤",
}

export const SPOT_FILTERS_DEFAULTS: Filters<SpotFilterKey> = {
  // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
  [SpotFilterKey.PNL]: {
    filter: SpotFilterKey.PNL,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 10,
    symbol: FILTER_SYMBOL.DOLLAR,
  },

  [SpotFilterKey.TOTAL_TRADES]: {
    filter: SpotFilterKey.TOTAL_TRADES,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    symbol: FILTER_SYMBOL.NUMBER,
    value: 2,
    common: false,
  },

  // NOT CURRENTLY AFFECTED BY BACKEND
  [SpotFilterKey.WIN_RATE]: {
    filter: SpotFilterKey.WIN_RATE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 50,
    symbol: FILTER_SYMBOL.PERCENTAGE,
  },

  [SpotFilterKey.AVG_ORDER]: {
    filter: SpotFilterKey.AVG_ORDER,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 100,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },
  [SpotFilterKey.LAST_ACTION_TIMESTAMP]: {
    filter: SpotFilterKey.LAST_ACTION_TIMESTAMP,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 30,
    symbol: FILTER_SYMBOL.DAY,
    common: true,
  },
  [SpotFilterKey.ROI]: {
    filter: SpotFilterKey.ROI,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 30,
    symbol: FILTER_SYMBOL.PERCENTAGE,
  },
}

export const PERPS_FILTERS_DEFAULTS: Filters<PerpsFilterKey> = {
  // IMP: DO NOT CHANGE WITHOUT CHECKING WITH THE BACKEND
  [PerpsFilterKey.TRADE_COUNT]: {
    filter: PerpsFilterKey.TRADE_COUNT,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    symbol: FILTER_SYMBOL.NUMBER,
    value: 2,
    common: true,
  },
  [PerpsFilterKey.WIN_RATE]: {
    filter: PerpsFilterKey.WIN_RATE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 50,
    symbol: FILTER_SYMBOL.PERCENTAGE,
    common: true,
  },
  [PerpsFilterKey.PNL]: {
    filter: PerpsFilterKey.PNL,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: true,
    value: 10,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },

  // NOT CURRENTLY AFFECTED BY BACKEND
  [PerpsFilterKey.AVG_VOLUME]: {
    filter: PerpsFilterKey.AVG_VOLUME,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 100,
    symbol: FILTER_SYMBOL.DOLLAR,
    common: true,
  },
  [PerpsFilterKey.LAST_CLOSED_TRADE]: {
    filter: PerpsFilterKey.LAST_CLOSED_TRADE,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 30,
    symbol: FILTER_SYMBOL.DAY,
    common: true,
  },
  [PerpsFilterKey.ROI]: {
    filter: PerpsFilterKey.ROI,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 20,
    symbol: FILTER_SYMBOL.PERCENTAGE,
    common: true,
  },
  [PerpsFilterKey.WINS]: {
    filter: PerpsFilterKey.WINS,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 5,
    symbol: FILTER_SYMBOL.NUMBER,
  },
  [PerpsFilterKey.LOSSES]: {
    filter: PerpsFilterKey.LOSSES,
    type: FilterType.LOWER_THAN_EQUALS,
    isActive: false,
    value: 4,
    symbol: FILTER_SYMBOL.NUMBER,
  },
  // [PerpsFilterKey.PROFIT_RATE]: {
  //   filter: PerpsFilterKey.PROFIT_RATE,
  //   type: FilterType.GREATER_THAN_EQUALS,
  //   isActive: false,
  //   value: 100,
  //   symbol: FILTER_SYMBOL.PERCENTAGE,
  // },
  // [PerpsFilterKey.AVG_LEVERAGE]: {
  //   filter: PerpsFilterKey.AVG_LEVERAGE,
  //   type: FilterType.GREATER_THAN_EQUALS,
  //   isActive: false,
  //   value: 20,
  //   symbol: FILTER_SYMBOL.MULTIPLIER,
  // },
  [PerpsFilterKey.FIRST_OPEN_TRADE]: {
    filter: PerpsFilterKey.FIRST_OPEN_TRADE,
    type: FilterType.GREATER_THAN_EQUALS,
    isActive: false,
    value: 10,
    symbol: FILTER_SYMBOL.DAY,
  },
}
