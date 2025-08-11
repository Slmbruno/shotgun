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
    itemStyle: { color: "var(--foreground-tertiary)" },
    itemHoverStyle: { color: "var(--foreground)" },
  },
  credits: { enabled: false },
  exporting: { enabled: false },
  accessibility: {
    enabled: false,
    keyboardNavigation: {
      enabled: false,
    },
  },
  xAxis: {
    gridLineColor: "var(--border)",
    lineColor: "var(--foreground-tertiary)",
    labels: {
      y: 16,
      padding: 0,
      style: { color: "var(--foreground-tertiary)", whiteSpace: "nowrap" },
    },
  },
  yAxis: {
    title: { text: "" },
    gridLineColor: "var(--border)",
    labels: { style: { color: "var(--foreground-tertiary)", whiteSpace: "nowrap" } },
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
      color: "var(--foreground-tertiary)",
    },
  },
  tooltip: {
    padding: 6,
    borderRadius: 6,
    outside: true,
    shared: true,
    shadow: false,
    useHTML: true,
    backgroundColor: "var(--popover)",
    borderWidth: 1,
    borderColor: "var(--border)",
    style: { zIndex: 9999, color: "var(--foreground)" },
  },
}

export const zoomingOptions: Highcharts.ChartZoomingOptions = {
  type: "x",
  resetButton: {
    theme: {
      r: 6,
      fill: "var(--background)",
      stroke: "var(--border)",
      style: { color: "var(--foreground-tertiary)" },
      states: {
        hover: {
          fill: "var(--background)",
          style: { color: "var(--foreground)" },
        },
      },
    },
    position: { x: -2, y: -10 },
  },
}
