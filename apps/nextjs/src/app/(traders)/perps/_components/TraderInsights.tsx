"use client"

import React, { useMemo } from "react"

import TradersComparison from "~/app/(_qa-testing)/markets/_components/MarketsSheet/TradersComparison"
import { Skeleton } from "~/components/ui"

import { TraderInsights as TraderInsightsType } from "@shotgun/types"
import { formatPercentage } from "@shotgun/utils/format"

// const tabs = ["Sentiment", "Breakdown"] as const
// type Tab = (typeof tabs)[number]

type Props = {
  tableData?: TraderInsightsType
  isLoading: boolean
}

const TraderInsights = ({ tableData, isLoading }: Props) => {
  // const [activeTab, setActiveTab] = useState<Tab>("Sentiment")
  // const [activeLayout, setActiveLayout] = useState<"table" | "treemap">("table")

  const { bullOrders, bearOrders, bullSentiment, shortSentiment, longVolume, shortVolume } =
    useMemo(() => {
      let bullOrders = 0
      let bearOrders = 0
      let shortVolume = 0
      let longVolume = 0

      tableData?.global_stats.forEach((entry) => {
        shortVolume += entry.short_total_volume
        longVolume += entry.long_total_volume
        bullOrders += entry.long_total_count
        bearOrders += entry.short_total_count
      })

      const totalOrders = bullOrders + bearOrders

      return {
        bullSentiment: (bullOrders / totalOrders) * 100,
        shortSentiment: (bearOrders / totalOrders) * 100,
        shortVolume,
        longVolume,
        bullOrders,
        bearOrders,
      }
    }, [tableData?.global_stats])

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex items-center justify-between border-t border-border-background p-4">
        <div className="flex w-full flex-col gap-2">
          <div className="flex justify-between">
            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#60CA8B]">
              BULLS{" "}
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-text">
                  {formatPercentage(bullSentiment, { decimals: 0 })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap font-bold text-[#E34F52]">
              {isLoading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="text-text">
                  {formatPercentage(shortSentiment, { decimals: 0 })}
                </span>
              )}{" "}
              BEARS
            </div>
          </div>

          <div className="flex h-2 w-full gap-1 rounded-sm bg-[#E34F52]">
            <div
              className="h-full rounded-sm bg-[#60CA8B]"
              style={{ width: `${bullSentiment}%` }}
            />
          </div>

          <div className="flex justify-between">
            <div className="flex items-center gap-1 text-[#777E8C]">
              {isLoading ? <Skeleton className="h-4 w-12" /> : bullOrders} Open Orders
            </div>
            <div className="flex items-center gap-1 text-[#777E8C]">
              {isLoading ? <Skeleton className="h-4 w-12" /> : bearOrders} Open Orders
            </div>
          </div>
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
        <TradersComparison
          data={tableData?.avg_stats}
          header={false}
          longVolume={longVolume}
          shortVolume={shortVolume}
        />
      </div>

      {/*   <div className="flex items-center justify-between p-3">
       
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

            {activeTab === "Top Open Orders" && isDesktop && (
          <TabSwitch
            size="small"
            role="trader_insights_table"
            activeTab={activeLayout}
            onChange={setActiveLayout}
            tabs={[
              { label: "", value: "table", Icon: Table },
              { label: "", value: "treemap", Icon: Layout },
            ]}
          />
        )} 
      </div>

      { /* activeTab !== "Top Open Orders" && activeTab === "Sentiment" &&  */}

      {/* activeTab === "Top Open Orders" ? (
        <>
          {activeLayout === "table" ? (
            <TraderInsightsTable tableData={tableData?.open_trades} isLoading={isLoading} />
          ) : (
            <TreeMapChart data={tableData?.open_trades} />
          )}
        </>
      ) :activeTab === "Sentiment" ? (
          <SentimentTable tableData={tableData?.global_stats} isLoading={isLoading} />
        ) : (
          
        )
     */}
    </div>
  )
}

export default TraderInsights
