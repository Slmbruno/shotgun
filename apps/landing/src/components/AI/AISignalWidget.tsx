import React from "react"
import { AlertTriangle, CheckCircle2, PauseCircle, Sparkles } from "lucide-react"

import Button from "../ui/Button"

type SignalType = "Buy" | "Sell" | "Neutral"

type Token = {
	name: string
	symbol: string
}

const TOKENS: Token[] = [
	{ name: "Solana", symbol: "SOL" },
	{ name: "Bitcoin", symbol: "BTC" },
	{ name: "Ethereum", symbol: "ETH" },
	{ name: "Jito", symbol: "JTO" },
	{ name: "Jupiter", symbol: "JUP" },
]

function getMockSignal(symbol: string): { signal: SignalType; confidence: number } {
	const hash = Array.from(symbol)
		.map((c) => c.charCodeAt(0))
		.reduce((a, b) => a + b, 0)
	const mod = hash % 3
	const confidence = 55 + (hash % 45) // 55-99
	if (mod === 0) return { signal: "Buy", confidence }
	if (mod === 1) return { signal: "Sell", confidence }
	return { signal: "Neutral", confidence: 50 }
}

const badgeStyles: Record<SignalType, string> = {
	Buy: "bg-[#16a34a] text-white",
	Sell: "bg-[#dc2626] text-white",
	Neutral: "bg-[#525252] text-white",
}

const iconBySignal: Record<SignalType, React.ReactNode> = {
	Buy: <CheckCircle2 className="size-4" />,
	Sell: <AlertTriangle className="size-4" />,
	Neutral: <PauseCircle className="size-4" />,
}

export const AISignalWidget: React.FC = () => {
	const [selected, setSelected] = React.useState<Token>(TOKENS[0]!)
	const [aiEnabled, setAiEnabled] = React.useState(true)
	const { signal, confidence } = getMockSignal(selected.symbol)

	return (
		<div className="bg-card/40 border-foreground/10 relative flex w-full flex-col gap-4 rounded-xl border p-5 md:p-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Sparkles className="stroke-primary size-4" />
					<p className="text-sm font-semibold">AI Signal</p>
				</div>
				<label className="inline-flex cursor-pointer items-center gap-2 text-xs">
					<span className="text-muted-foreground">Enable</span>
					<input
						type="checkbox"
						checked={aiEnabled}
						onChange={(e) => setAiEnabled(e.target.checked)}
						className="peer sr-only"
					/>
					<span className="peer-checked:bg-primary relative inline-block h-5 w-9 rounded-full bg-[#262626] transition-colors">
						<span className="peer-checked:translate-x-4 absolute left-0 top-0 m-0.5 inline-block size-4 rounded-full bg-white transition-transform" />
					</span>
				</label>
			</div>

			<div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
				<select
					value={selected.symbol}
					onChange={(e) => {
						const next = TOKENS.find((t) => t.symbol === e.target.value)!
						setSelected(next)
					}}
					className="border-foreground/10 w-full rounded-md border bg-[#0f0f0f] px-3 py-2 text-sm outline-none md:w-auto"
				>
					{TOKENS.map((t) => (
						<option key={t.symbol} value={t.symbol}>
							{t.name} ({t.symbol})
						</option>
					))}
				</select>

				<div className="hidden h-6 w-px bg-[#262626] md:block" />

				<div className="flex items-center gap-2">
					<span
						className={`${badgeStyles[signal]} inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold`}
						aria-label={`Signal ${signal}`}
					>
						{iconBySignal[signal]}
						{aiEnabled ? signal : "Disabled"}
					</span>
					{aiEnabled && (
						<span className="text-muted-foreground text-xs">Confidence: {confidence}%</span>
					)}
				</div>
			</div>

			<div className="text-muted-foreground text-xs">
				{aiEnabled ? (
					<p>
						Based on momentum, orderflow and on-chain flows, AI suggests {signal.toLowerCase()} on{" "}
						{selected.symbol}.
					</p>
				) : (
					<p>Toggle AI to view real-time recommendations.</p>
				)}
			</div>

			<div className="flex items-center gap-3 pt-1">
				<Button variant="white" className="h-9 px-3 text-xs font-bold md:h-10 md:px-4 md:text-sm">
					Simulate Trade
				</Button>
				<Button variant="secondary" className="h-9 px-3 text-xs font-semibold md:h-10 md:px-4 md:text-sm">
					View Rationale
				</Button>
			</div>
		</div>
	)
}

export default AISignalWidget



