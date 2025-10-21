"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import { BarChartBig, Table } from "lucide-react"

import SpotTraderHeader from "./_components/SpotTraderHeader"
import SpotTraderOverview from "./_components/SpotTraderOverview"
import SpotTraderTabs from "./_components/SpotTraderTabs"
import BottomNavigation from "~/components/ui/BottomNavigation"

const SpotTraderPageClient = () => {
  const [bottomNavItem, setBottomNavItem] = useState<"Trader Stats" | "Tables">("Trader Stats")

  const { address } = useParams<{ address: string }>()

  return (
    <div className="mx-auto flex max-w-[1550px] min-w-0 flex-1 flex-col lg:gap-0 lg:p-5">
      <SpotTraderHeader />

      <div className="scrollbar-hide flex min-h-0 flex-1 flex-col overflow-y-auto">
        {bottomNavItem === "Trader Stats" && <SpotTraderOverview className="p-2 lg:hidden" />}
        {bottomNavItem === "Tables" && (
          <SpotTraderTabs walletAddresses={[address]} className="lg:hidden" />
        )}
        <div className="hidden lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <SpotTraderOverview />
          <SpotTraderTabs walletAddresses={[address]} />
        </div>
      </div>

      <BottomNavigation
        activeItem={bottomNavItem}
        items={[
          {
            Icon: BarChartBig,
            label: "Trader Stats",
            onClick: () => setBottomNavItem("Trader Stats"),
          },
          {
            Icon: Table,
            label: "Tables",
            onClick: () => setBottomNavItem("Tables"),
          },
        ]}
      />
    </div>
  )
}

export default SpotTraderPageClient
