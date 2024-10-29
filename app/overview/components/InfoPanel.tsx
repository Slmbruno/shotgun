"use client"

import React from "react"

import useGlobalActivityFeedQuery from "../hooks/useGlobalActivityFeedQuery"

import ConnectButton from "../../../components/ConnectButton"
import Dropdown from "../../../components/Dropdown"

import { ProtocolKeys } from "../../../constants/protocols"
import { useSettingsStore } from "../../../stores"
import ActivityFeed from "../../traders/components/ActivityFeed"
import MyOrdersTable from "./MyOrdersTable"
import Referrals from "./Referrals"

type Props = {
  protocol: ProtocolKeys | null
}

const InfoPanel = ({ protocol }: Props) => {
  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  const wallet = useSettingsStore((s) => s.wallet)

  return (
    <div className="flex h-full w-[455px] flex-col border-l border-border-background">
      <Dropdown name="My Positions">
        {wallet ? (
          <MyOrdersTable protocol={protocol} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">CHECK MY CURRENT POSITIONS</p>
            <ConnectButton />
          </div>
        )}
      </Dropdown>

      <Dropdown name="Your Referral Stats">
        <Referrals />
      </Dropdown>

      <Dropdown name="Global Activity Feed">
        <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
      </Dropdown>
    </div>
  )
}

export default InfoPanel
