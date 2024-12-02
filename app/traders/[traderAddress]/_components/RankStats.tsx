import React, { useState } from "react"

import { UnderlineTab } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"

// const RankingTag = ({ isLoading, value }: { isLoading: boolean; value?: number }) => {
//   let placement = ""

//   if (value === 1) {
//     placement = "st"
//   } else if (value === 2) {
//     placement = "nd"
//   } else if (value === 3) {
//     placement = "rd"
//   } else {
//     placement = "th"
//   }

//   if (isLoading) {
//     return <Skeleton className="h-full w-20" />
//   }

//   if (!value) {
//     return <p className="text-text-muted">--/--</p>
//   }

//   return (
//     <p className="text-destructive-focus">
//       {value}
//       <sup>{placement}</sup>
//     </p>
//   )
// }

const tabs = ["PnL", "ROI", "Win Rate"] as const
type Tab = (typeof tabs)[number]

type Props = {
  availableProtocols: ProtocolKeys[]
  protocol: ProtocolKeys | null
  traderAddress: string
}

const RankStats = ({}: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("PnL")

  // const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)

  // const chartData = useMemo(() => {
  //   if (!generalStatsQuery.data) return []

  //   const { pnl, roi, win_rate, total_traders } = generalStatsQuery.data.trader_comparisons

  //   return [
  //     {
  //       value: 100 - (pnl / total_traders) * 100,
  //       label: "PNL",
  //     },
  //     {
  //       value: 100 - (roi / total_traders) * 100,
  //       label: "ROI",
  //     },
  //     {
  //       value: 100 - (win_rate / total_traders) * 100,
  //       label: "Win Rate",
  //     },
  //   ]
  // }, [generalStatsQuery.data])

  return (
    <div className="flex size-full flex-col">
      <UnderlineTab
        role="perps_rank_tab"
        color="bg-primary"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />

      {/* <div>
        <div className="flex border-b border-border-background">
          <div className="flex flex-1 justify-between border-r border-border-background px-4 py-3">
            <p className="text-text-secondary">Platform</p>
            <div className="flex items-center gap-1">
              {protocol ? (
                <>
                  <Image
                    className="size-4 shrink-0 rounded-full"
                    src={PROTOCOLS[protocol].image}
                    alt=""
                  />
                  <p>{PROTOCOLS[protocol].name}</p>
                </>
              ) : (
                <>
                  <ImagesStack images={availableProtocols.map((entry) => PROTOCOLS[entry].image)} />
                  {availableProtocols.length === 1 && (
                    <p>{PROTOCOLS[availableProtocols[0]].name}</p>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex flex-1 justify-between px-4 py-3">
            <p className="text-text-secondary">Total Traders</p>
            <p>{generalStatsQuery.data?.trader_comparisons.total_traders || "--/--"}</p>
          </div>
        </div>
        <div className="flex justify-between border-b border-border-background px-4 py-3">
          <p className="text-text-secondary">PnL</p>
          <RankingTag
            isLoading={generalStatsQuery.isLoading}
            value={generalStatsQuery.data?.trader_comparisons.pnl}
          />
        </div>
        <div className="flex justify-between border-b border-border-background px-4 py-3">
          <p className="text-text-secondary">ROI</p>
          <RankingTag
            isLoading={generalStatsQuery.isLoading}
            value={generalStatsQuery.data?.trader_comparisons.roi}
          />
        </div>
        <div className="flex justify-between border-b border-border-background px-4 py-3">
          <p className="text-text-secondary">Win Rate</p>
          <RankingTag
            isLoading={generalStatsQuery.isLoading}
            value={generalStatsQuery.data?.trader_comparisons.win_rate}
          />
        </div>
      </div>

      {generalStatsQuery.data ? (
        <div className="relative grid size-full">
          <div className="absolute left-1/2 top-1/2 size-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,_rgba(110,_122,_173,_0.3)_0%,_rgba(19,_21,_32,_0)_100%)]" />

          <PolarChart data={chartData} />
        </div>
      ) : (
        <div className="grid size-full place-content-center">
          <Loader />
        </div>
      )} */}
    </div>
  )
}

export default RankStats
