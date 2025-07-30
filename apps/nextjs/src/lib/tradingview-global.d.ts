import type {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
} from "../../public/static/charting_library"

// TradingView widget is loaded as a UMD module and available globally
declare global {
  interface Window {
    TradingView: {
      widget: new (options: ChartingLibraryWidgetOptions) => IChartingLibraryWidget
    }
  }
}

export {}
