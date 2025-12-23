import React from "react"
import Image from "next/image"
import { Crosshair, MousePointer2, Radar, Waves } from "lucide-react"

type Mode = "Icon" | "Line" | "Area" | "Zone"

export const ChartSignalPreview: React.FC = () => {
	const [mode, setMode] = React.useState<Mode>("Icon")

	return (
		<div className="bg-card/40 border-foreground/10 relative w-full rounded-xl border p-5 md:p-6">
			<div className="mb-4 flex items-center justify-between">
				<p className="text-sm font-semibold">Chart Signal Display</p>
				<div className="flex items-center gap-1">
					{(["Icon", "Line", "Area", "Zone"] as Mode[]).map((m) => (
						<button
							key={m}
							onClick={() => setMode(m)}
							className={`${
								mode === m ? "bg-primary text-black" : "bg-[#171717] text-foreground"
							} inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors`}
						>
							{m === "Icon" && <MousePointer2 className="size-3.5" />}
							{m === "Line" && <Crosshair className="size-3.5" />}
							{m === "Area" && <Waves className="size-3.5" />}
							{m === "Zone" && <Radar className="size-3.5" />}
							{m}
						</button>
					))}
				</div>
			</div>

			<div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
				<Image
					alt="Chart"
					src="/Hero/LP_Main.jpg"
					fill
					className="object-cover opacity-40"
					sizes="(min-width: 1024px) 640px, 100vw"
				/>

				{/* Overlay demo layers */}
				{mode === "Icon" && (
					<div className="absolute inset-0">
						<div className="absolute left-[20%] top-[60%] -translate-x-1/2 -translate-y-1/2">
							<div className="bg-[#16a34a] ring-2 ring-black/30 inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold text-white">
								Buy
							</div>
						</div>
						<div className="absolute left-[65%] top-[35%] -translate-x-1/2 -translate-y-1/2">
							<div className="bg-[#dc2626] ring-2 ring-black/30 inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold text-white">
								Sell
							</div>
						</div>
					</div>
				)}

				{mode === "Line" && (
					<div className="absolute inset-0">
						<div className="bg-[#16a34a] absolute left-[10%] top-[50%] h-0.5 w-[40%] opacity-80" />
						<div className="bg-[#dc2626] absolute left-[55%] top-[40%] h-0.5 w-[30%] opacity-80" />
					</div>
				)}

				{mode === "Area" && (
					<div className="absolute inset-0">
						<div className="bg-[#16a34a]/20 absolute bottom-0 left-0 h-2/5 w-1/2" />
						<div className="bg-[#dc2626]/20 absolute right-0 top-0 h-1/3 w-2/5" />
					</div>
				)}

				{mode === "Zone" && (
					<div className="absolute inset-0">
						<div className="ring-[#16a34a]/40 absolute left-[15%] top-[55%] h-[22%] w-[22%] rounded-md ring-4" />
						<div className="ring-[#dc2626]/40 absolute left-[55%] top-[25%] h-[25%] w-[25%] rounded-md ring-4" />
					</div>
				)}
			</div>

			<p className="text-muted-foreground mt-3 text-xs">
				Preview how Buy/Sell cues can appear on charts. Choose a style.
			</p>
		</div>
	)
}

export default ChartSignalPreview



