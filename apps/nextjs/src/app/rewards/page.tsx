"use client"

import React from "react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import Affiliates from "./_components/affiliates"
import Cashback from "./_components/cashback"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import MainTab from "~/components/MainTab"

import { cn } from "@shotgun/utils"

const tabs = ["cashback", "referrals"]

const RewardsPage = () => {
  const [tab, setTab] = useQueryState("tab", parseAsStringEnum(tabs).withDefault("cashback"))

  return (
    <div className="mx-auto flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto lg:h-auto lg:max-w-6xl lg:p-6">
      <MainTab
        activeTab={tab}
        className="mb-5 hidden w-fit lg:flex"
        tabs={tabs.map((tab) => ({
          value: tab,
          label: tab.charAt(0).toUpperCase() + tab.slice(1),
        }))}
        onChange={setTab}
      />

      <AuthProtectionOverlay>
        {tab === "cashback" ? <Cashback /> : <Affiliates />}
      </AuthProtectionOverlay>

      <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "cashback" && "text-primary"
          )}
          onClick={() => setTab("cashback")}
        >
          Cashback
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            tab === "referrals" && "text-primary"
          )}
          onClick={() => setTab("referrals")}
        >
          Referrals
        </button>
      </div>
    </div>
  )
}

export default RewardsPage
