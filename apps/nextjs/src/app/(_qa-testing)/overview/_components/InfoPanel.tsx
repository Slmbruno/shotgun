"use client"

import React from "react"

import useGlobalActivityFeedQuery from "../_hooks/useGlobalActivityFeedQuery"

import { ActivityFeed } from "~/app/(traders)/perps/_components"
import ExpandableCard from "~/components/ExpandableCard"
import LoginDialog from "~/components/LoginDialog"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { useAccountStore } from "@shotgun/zustand"

import MyOrdersTable from "./MyOrdersTable"
import Referrals from "./Referrals"

type Props = {
  protocol: PerpsProtocolKeys
}

const InfoPanel = ({ protocol }: Props) => {
  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  return (
    <div className="flex h-full w-[363px] flex-col gap-6">
      <ExpandableCard title="My Positions/Portfolio Holdings" tab>
        {primaryWallet ? (
          <MyOrdersTable protocol={protocol} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">CHECK MY CURRENT POSITIONS</p>
            <LoginDialog />
          </div>
        )}
      </ExpandableCard>

      <ExpandableCard title="My Referral Stats">
        <Referrals />
      </ExpandableCard>

      <ExpandableCard title="My Activity Feed">
        <ActivityFeed query={activityFeedQuery} />
      </ExpandableCard>
    </div>
  )
}

export default InfoPanel
