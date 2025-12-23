import React from "react"

import AISignalWidget from "./AISignalWidget"
import PortfolioSignal from "./PortfolioSignal"
import TopMovers from "./TopMovers"
import ChartSignalPreview from "./ChartSignalPreview"

const AISignalsSection: React.FC = () => {
	return (
		<section className="relative mx-auto flex w-full flex-col">
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-8 md:gap-10 lg:px-32 xl:px-0">
				<h2 className="font-funnel text-3xl font-semibold md:text-5xl">AI Signals Prototype</h2>
				<p className="text-muted-foreground md:text-lg">
					Explore how AI signals integrate into Shotgun: single-asset signal, portfolio rebalance
					advice, movers with AI tags, and chart overlays.
				</p>

				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<AISignalWidget />
					<PortfolioSignal />
				</div>

				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<TopMovers />
					<ChartSignalPreview />
				</div>
			</div>
		</section>
	)
}

export default AISignalsSection



