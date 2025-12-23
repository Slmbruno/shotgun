"use client"

import React from "react"

import AISignalsSection from "~/components/AI"

export default function AIPreviewPage() {
	return (
		<div className="relative flex min-h-svh w-full flex-col gap-16 pb-24 pt-12">
			<div className="mx-auto w-full max-w-6xl px-8 lg:px-32 xl:px-0">
				<h1 className="font-funnel text-4xl font-semibold md:text-6xl">AI Signals Preview</h1>
				<p className="text-muted-foreground mt-2 md:text-lg">
					Standalone view of the AI widgets for quick visual review and screenshots.
				</p>
			</div>
			<AISignalsSection />
		</div>
	)
}



