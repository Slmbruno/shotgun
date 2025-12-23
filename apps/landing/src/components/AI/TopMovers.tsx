import React from "react"

type Row = {
	symbol: string
	name: string
	changePct: number
	volume: string
}

const ROWS: Row[] = [
	{ symbol: "SOL", name: "Solana", changePct: 6.4, volume: "$1.2B" },
	{ symbol: "JUP", name: "Jupiter", changePct: 12.1, volume: "$420M" },
	{ symbol: "JTO", name: "Jito", changePct: -4.2, volume: "$180M" },
	{ symbol: "HYPE", name: "Hyperliquid", changePct: 3.9, volume: "$95M" },
	{ symbol: "PUMP", name: "Pump.fun", changePct: 25.2, volume: "$60M" },
]

type Signal = "Buy" | "Sell" | "Neutral"

function getSignalFor(symbol: string): Signal {
	const n = symbol.charCodeAt(0) % 3
	if (n === 0) return "Buy"
	if (n === 1) return "Sell"
	return "Neutral"
}

const signalBadge: Record<Signal, string> = {
	Buy: "bg-[#16a34a] text-white",
	Sell: "bg-[#dc2626] text-white",
	Neutral: "bg-[#525252] text-white",
}

export const TopMovers: React.FC = () => {
	const [showAI, setShowAI] = React.useState(true)

	return (
		<div className="bg-card/40 border-foreground/10 relative w-full rounded-xl border p-5 md:p-6">
			<div className="mb-4 flex items-center justify-between">
				<p className="text-sm font-semibold">Trenches / Top Movers</p>
				<label className="inline-flex cursor-pointer items-center gap-2 text-xs">
					<span className="text-muted-foreground">AI Signal</span>
					<input
						type="checkbox"
						checked={showAI}
						onChange={(e) => setShowAI(e.target.checked)}
						className="peer sr-only"
					/>
					<span className="peer-checked:bg-primary relative inline-block h-5 w-9 rounded-full bg-[#262626] transition-colors">
						<span className="peer-checked:translate-x-4 absolute left-0 top-0 m-0.5 inline-block size-4 rounded-full bg-white transition-transform" />
					</span>
				</label>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full text-left text-sm">
					<thead className="text-muted-foreground">
						<tr className="[&>th]:py-2">
							<th className="font-medium">Asset</th>
							<th className="font-medium">24h Change</th>
							<th className="font-medium">Volume</th>
							{showAI && <th className="font-medium">AI</th>}
						</tr>
					</thead>
					<tbody>
						{ROWS.map((row) => {
							const s = getSignalFor(row.symbol)
							return (
								<tr key={row.symbol} className="border-foreground/10 border-t">
									<td className="py-3">
										<div className="flex items-center gap-2">
											<span className="font-semibold">{row.symbol}</span>
											<span className="text-muted-foreground">{row.name}</span>
										</div>
									</td>
									<td className={`py-3 ${row.changePct >= 0 ? "text-[#16a34a]" : "text-[#dc2626]"}`}>
										{row.changePct >= 0 ? "+" : ""}
										{row.changePct}%
									</td>
									<td className="py-3">{row.volume}</td>
									{showAI && (
										<td className="py-3">
											<span className={`${signalBadge[s]} rounded-full px-2.5 py-1 text-xs font-semibold`}>
												{s}
											</span>
										</td>
									)}
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>
		</div>
	)
}

export default TopMovers



