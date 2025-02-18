"use client"

import React from "react"

import useMyWalletParams from "./_hooks"

import PerpOverview from "../../perps/[address]/_components/PerpTraderOverview"
import PerpTraderTabs from "../../perps/[address]/_components/PerpTraderTabs"
import SpotTraderOverview from "../../spots/[address]/_components/SpotTraderOverview"
import SpotTraderTabs from "../../spots/[address]/_components/SpotTraderTabs"
import MyWalletHeader from "./_components/MyWalletHeader"

const MyWalletPage = () => {
  const [tab] = useMyWalletParams()

  return (
    <div className="flex size-full flex-col p-6">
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
