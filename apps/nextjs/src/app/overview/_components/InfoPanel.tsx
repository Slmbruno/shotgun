"use client"

import React from "react"

import useGlobalActivityFeedQuery from "../_hooks/useGlobalActivityFeedQuery"

import ConnectButton from "../../../components/ConnectButton"
import { ActivityFeed } from "~/app/(traders)/perps/_components"
import ExpandableCard from "~/components/ExpandableCard"

import { ProtocolKeys } from "../../../constants/protocols"
import { useAccountStore } from "../../../stores"
import MyOrdersTable from "./MyOrdersTable"
import Referrals from "./Referrals"

type Props = {
  protocol: ProtocolKeys | null
}

const InfoPanel = ({ protocol }: Props) => {
  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  const wallet = useAccountStore((s) => s.wallet)

  return (
    <div className="flex h-full w-[363px] flex-col gap-6">
      <ExpandableCard title="My Positions/Portfolio Holdings" tab>
        {wallet ? (
          <MyOrdersTable protocol={protocol} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">CHECK MY CURRENT POSITIONS</p>
            <ConnectButton />
          </div>
        )}
      </ExpandableCard>

      <ExpandableCard title="My Referral Stats">
        <Referrals />
      </ExpandableCard>

      <ExpandableCard title="My Activity Feed">
        <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
      </ExpandableCard>
    </div>
  )
}

export default InfoPanel
