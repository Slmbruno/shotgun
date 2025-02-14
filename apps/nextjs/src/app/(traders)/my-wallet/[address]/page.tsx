"use client"

import React, { useState } from "react"

import PerpOverview from "../../perps/[address]/_components/PerpTraderOverview"
import PerpTraderTabs from "../../perps/[address]/_components/PerpTraderTabs"
import SpotTraderOverview from "../../spots/[address]/_components/SpotTraderOverview"
import SpotTraderTabs from "../../spots/[address]/_components/SpotTraderTabs"
import MyWalletHeader from "./_components/MyWalletHeader"
import { TabSwitch } from "~/components/ui"

const MyWalletPage = () => {
  const [perpsTab, setPerpsTab] = useState<"Perps" | "Spot">("Perps")

  return (
    <div className="flex size-full flex-col p-6">
      <MyWalletHeader />

      <div className="mt-4 w-fit">
        <TabSwitch
          role="perps"
          activeTab={perpsTab}
          onChange={setPerpsTab}
          tabs={[
            { value: "Perps", label: "Perps" },
            { value: "Spot", label: "Spot" },
          ]}
        />
      </div>

      {perpsTab === "Perps" ? (
        <>
          <PerpOverview />
          <PerpTraderTabs />
        </>
      ) : (
        <>
          <SpotTraderOverview />
          <SpotTraderTabs />
        </>
      )}
    </div>
  )
}

export default MyWalletPage
