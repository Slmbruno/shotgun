"use client"

import React from "react"

import useMyWalletParams from "./_hooks"

import PerpOverview from "../../perps/[address]/[protocol]/_components/PerpTraderOverview"
import PerpTraderTabs from "../../perps/[address]/[protocol]/_components/PerpTraderTabs"
import SpotTraderOverview from "../../spot/[address]/_components/SpotTraderOverview"
import SpotTraderTabs from "../../spot/[address]/_components/SpotTraderTabs"
import MyWalletHeader from "./_components/MyWalletHeader"

const MyWalletPage = () => {
  const [tab] = useMyWalletParams()

  return (
    <div className="flex size-full flex-col lg:p-6">
      <MyWalletHeader />

      {tab === "Perps" ? (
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
