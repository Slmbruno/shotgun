"use client"

import React from "react"
import { Gift, Megaphone } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import Affiliates from "./_components/affiliates"
import Cashback from "./_components/cashback"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import MainTab from "~/components/MainTab"
import BottomNavigation from "~/components/ui/BottomNavigation"

const tabs = ["cashback", "referrals"]

const RewardsPage = () => {
  const [tab, setTab] = useQueryState("tab", parseAsStringEnum(tabs).withDefault("cashback"))

  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col lg:gap-4 lg:p-6">
      <MainTab
        activeTab={tab}
        role="rewards-nav-tab"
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

      <BottomNavigation
        activeItem={tab === "cashback" ? "Cashback" : "Referrals"}
        items={[
          {
            Icon: Gift,
            label: "Cashback",
            onClick: () => void setTab("cashback"),
          },
          {
            Icon: Megaphone,
            label: "Referrals",
            onClick: () => void setTab("referrals"),
          },
        ]}
      />
    </div>
  )
}

export default RewardsPage
