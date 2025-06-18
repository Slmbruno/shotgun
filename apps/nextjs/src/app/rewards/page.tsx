"use client"

import React from "react"

import {
  useAffiliateTransactionsTimeseriesQuery,
  useAffiliateVolumeTimeseriesQuery,
} from "@shotgun/hooks/affiliates"

import GraphCard from "../affiliates/_components/GraphCard"
import { Card, CardContent } from "~/components/Card"
import { Button } from "~/components/ui"

import { ReferralTier } from "@shotgun/types/affiliates"

import { apiBaseUrl } from "~/constants"

const RewardsPage = () => {
  const ordersTimeSeriesQuery = useAffiliateTransactionsTimeseriesQuery(apiBaseUrl, {
    tier: ReferralTier.ALL_TIME,
  })
  const volumeTimeSeriesQuery = useAffiliateVolumeTimeseriesQuery(apiBaseUrl, {
    tier: ReferralTier.ALL_TIME,
  })
  return (
    <div className="max-w-container text-destructive! mx-auto flex w-full flex-col lg:py-10">
      <h1 className="mb-8 text-2xl font-medium">Rewards</h1>

      <div className="grid grid-cols-3 gap-5">
        <Card>
          <CardContent className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">Cashback Tier</p>
              <div className="flex items-center gap-1">
                <Button size="sm">15%</Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="bg-input relative h-1 w-full rounded-full">
                <span className="bg-muted-foreground h-1 w-1/3" />
              </div>

              <div className="text-muted-foreground flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="bg-muted-foreground size-3 rounded-full" />
                  <p>3.6 SOL Traded</p>
                </div>

                <p>Trade 10 SOL for 20%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="text-muted-foreground mb-2 font-medium">SOL Earned</p>
            <p className="text-xl font-medium">0.21 SOL</p>
            <p className="text-muted-foreground text-xs opacity-60">0.32 SOL Claimed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="text-muted-foreground mb-2 font-medium">Rewards</p>
            <p className="text-xl font-medium">0.21 SOL</p>
            <p className="text-muted-foreground text-xs opacity-60">12.23 USD</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-5">
        <GraphCard title="SOL Rewards" query={ordersTimeSeriesQuery} />
        <GraphCard title="Total Volume" query={volumeTimeSeriesQuery} />
      </div>
    </div>
  )
}

export default RewardsPage
