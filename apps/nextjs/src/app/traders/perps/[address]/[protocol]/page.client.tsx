"use client"

import React, { useState } from "react"
import { BarChartBig, Table } from "lucide-react"

import PerpTraderHeader from "./_components/PerpTraderHeader"
import PerpTraderOverview from "./_components/PerpTraderOverview"
import PerpTraderTabs from "./_components/PerpTraderTabs"
import BottomNavigation from "~/components/ui/BottomNavigation"

const PerpTraderPageClient = () => {
  const [bottomNavItem, setBottomNavItem] = useState<"Trader Stats" | "Tables">("Trader Stats")

  return (
    <div className="mx-auto flex max-w-[1550px] min-w-0 flex-1 flex-col lg:gap-0 lg:p-5">
      <PerpTraderHeader />

      <div className="scrollbar-hide flex min-h-0 flex-1 flex-col overflow-y-auto">
        {bottomNavItem === "Trader Stats" && <PerpTraderOverview className="p-2 lg:hidden" />}
        {bottomNavItem === "Tables" && <PerpTraderTabs className="lg:hidden" />}
        <div className="hidden lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
          <PerpTraderOverview />
          <PerpTraderTabs />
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

export default PerpTraderPageClient
