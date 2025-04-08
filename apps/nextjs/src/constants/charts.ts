export const CHART_COLORS = [
  "#FDA4A4",
  "#FDEEA4",
  "#C2FDA4",
  "#A4FDD1",
  "#B3A4FD",
  "#FDA4FD",
  "#F9627B",
  "#99B78E",
  "#A4E2FD",
]

export const defaultChartOptions: Highcharts.Options = {
  title: { text: "" },
  subtitle: { text: "" },
  legend: {
    enabled: false,
    itemStyle: { color: "#B2BAC7" },
    itemHoverStyle: { color: "white" },
  },
  credits: { enabled: false },
  exporting: { enabled: false },
  accessibility: {
    enabled: false,
    keyboardNavigation: {
      enabled: false,
    },
  },
  chart: {
    backgroundColor: "transparent",
  },
  lang: {
    noData: "No data to display",
  },
  noData: {
    style: {
      fontWeight: "bold",
      fontSize: "13px",
      color: "#606B83",
    },
  },
  tooltip: {
    padding: 8,
    borderRadius: 6,
    outside: true,
    shared: true,
    shadow: false,
    useHTML: true,
    backgroundColor: "#23283D",
    borderWidth: 1,
    borderColor: "#FFFFFF08",
    style: { zIndex: 9999, color: "#FFFFFF" },
  },
}

export const zoomingOptions: Highcharts.ChartZoomingOptions = {
  type: "x",
  resetButton: {
    theme: {
      r: 6,
      fill: "#1B1F30",
      stroke: "#3C435D",
      style: { color: "#A9B0D1" },
      states: {
        hover: {
          fill: "#1F2437",
          style: { color: "white" },
        },
      },
    },
    position: { x: -2, y: -10 },
  },
}
