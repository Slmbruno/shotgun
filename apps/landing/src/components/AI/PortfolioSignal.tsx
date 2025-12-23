import React from "react"
import { AlertTriangle, PieChart } from "lucide-react"

import Button from "../ui/Button"

type Holding = {
	symbol: string
	weightPct: number
	pnlPct: number
}

const HOLDINGS: Holding[] = [
	{ symbol: "SOL", weightPct: 48, pnlPct: 62 },
	{ symbol: "JUP", weightPct: 22, pnlPct: 18 },
	{ symbol: "JTO", weightPct: 15, pnlPct: -8 },
	{ symbol: "BTC", weightPct: 10, pnlPct: 5 },
	{ symbol: "USDC", weightPct: 5, pnlPct: 0 },
]

export const PortfolioSignal: React.FC = () => {
	const [confidence] = React.useState(100)

	return (
		<div className="bg-card/40 border-foreground/10 relative flex w-full flex-col gap-4 rounded-xl border p-5 md:p-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<PieChart className="stroke-primary size-4" />
					<p className="text-sm font-semibold">Portfolio Signal</p>
				</div>
				<div className="inline-flex items-center gap-2 text-xs">
					<span className="bg-[#dc2626] inline-flex items-center gap-1 rounded-full px-3 py-1 text-white">
						<AlertTriangle className="size-4" />
						Sell JTO
					</span>
					<span className="text-muted-foreground">Confidence: {confidence}%</span>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-3 md:grid-cols-5">
				{HOLDINGS.map((h) => (
					<div
						key={h.symbol}
						className="border-foreground/10 flex flex-col rounded-lg border p-3"
					>
						<p className="text-xs text-muted-foreground">{h.symbol}</p>
						<p className="font-funnel text-2xl font-semibold">{h.weightPct}%</p>
						<p className={`text-xs ${h.pnlPct >= 0 ? "text-[#16a34a]" : "text-[#dc2626]"}`}>
							{h.pnlPct >= 0 ? "+" : ""}
							{h.pnlPct}% PnL
						</p>
					</div>
				))}
			</div>

			<p className="text-muted-foreground text-xs">
				Rebalance suggested: Reduce exposure to JTO due to momentum reversal and liquidity thinning.
			</p>

			<div className="flex items-center gap-3">
				<Button variant="white" className="h-9 px-3 text-xs font-bold md:h-10 md:px-4 md:text-sm">
					Rebalance (Mock)
				</Button>
				<Button variant="secondary" className="h-9 px-3 text-xs font-semibold md:h-10 md:px-4 md:text-sm">
					View Details
				</Button>
			</div>
		</div>
	)
}

export default PortfolioSignal



