import { useMemo, useState } from "react"

import {
  useCashbackBreakdownQuery,
  useCashbackFeesQuery,
  useMissionsQuery,
  useTransactionVolumeQuery,
} from "@shotgun/hooks"

import { Card, CardContent } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { MissionCategory } from "@shotgun/types"
import { ReferralTier } from "@shotgun/types/affiliates"
import { formatSolAmount, lamportsToSol } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import ClaimRewardsCard from "../affiliates/ClaimRewardsCard"
import GraphCard from "./GraphCard"
import MissionsAccordion from "./MissionsAccordion"

const Cashback = () => {
  const [cashbackTier, setCashbackTier] = useState(ReferralTier.ALL_TIME)
  const [volumeTier, setVolumeTier] = useState(ReferralTier.ALL_TIME)
  const [mobileView, setMobileView] = useState<"overview" | "analytics" | "missions">("overview")
  const [category, setCategory] = useState<MissionCategory>(MissionCategory.TRADING)
  const isDesktop = useIsDesktop()

  const cashbackQuery = useCashbackBreakdownQuery(apiBaseUrl)
  const volumeTimeSeriesQuery = useTransactionVolumeQuery(apiBaseUrl, volumeTier)
  const cashbackTimeSeriesQuery = useCashbackFeesQuery(apiBaseUrl, cashbackTier)

  const {
    tierVolumeProgressPercentage,
    totalCashbackRate,
    solTraded,
    solNeededForNextTier,
    totalNextTierCashbackRate,
    unclaimedSol,
    claimedSol,
  } = useMemo(() => {
    if (cashbackQuery.isLoading || !cashbackQuery.data) {
      return {
        tierVolumeProgressPercentage: "0%",
        totalCashbackRate: 0,
        solTraded: 0,
        solNeededForNextTier: 0,
        totalNextTierCashbackRate: 0,
        unclaimedSol: 0,
        claimedSol: 0,
      }
    }

    const progression = cashbackQuery.data.progression
    const cashback_rate = cashbackQuery.data.cashback_rate
    const summary = cashbackQuery.data.summary

    const current = progression.current_volume
    const needed = progression.volume_needed_for_next_tier
    let tierVolumeProgressPercentage = "100%"
    if (!progression.is_max_tier) {
      const denom = current + needed
      tierVolumeProgressPercentage = denom === 0 ? "100%" : `${(current / denom) * 100}%`
    }
    const totalCashbackRate =
      cashback_rate.early_deposit + cashback_rate.affiliate + cashback_rate.tier
    const totalNextTierCashbackRate =
      cashback_rate.early_deposit + cashback_rate.affiliate + progression.next_tier_rate
    return {
      tierVolumeProgressPercentage,
      totalCashbackRate,
      solTraded: lamportsToSol(current),
      solNeededForNextTier: lamportsToSol(needed),
      totalNextTierCashbackRate,
      unclaimedSol: lamportsToSol(summary.unclaimed),
      claimedSol: lamportsToSol(summary.claimed),
    }
  }, [cashbackQuery.isLoading, cashbackQuery.data])

  const missionsQuery = useMissionsQuery(apiBaseUrl)
  const { tradingMissions, communityMissions, gettingStartedMissions } = useMemo(() => {
    const missions = missionsQuery.data?.missions ?? []
    return {
      tradingMissions: missions.filter((m) => m.category === MissionCategory.TRADING),
      communityMissions: missions.filter((m) => m.category === MissionCategory.COMMUNITY),
      gettingStartedMissions: missions.filter(
        (m) => m.category === MissionCategory.GETTING_STARTED
      ),
    }
  }, [missionsQuery.data?.missions])

  if (isDesktop)
    return (
      <div>
        <div className="grid gap-5 lg:grid-cols-3">
          <Card>
            <CardContent className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-foreground-tertiary">Cashback Tier</p>
                <div className="flex items-center gap-3">
                  {/* <Badge className="h-8" variant="outline">{cashbackQuery.data?.progression.current_tier}</Badge> */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm">
                        {cashbackQuery.isLoading ? "..." : `${totalCashbackRate}%`}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="flex flex-col gap-1 text-xs">
                        <span>
                          Current Tier:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.tier ?? 0}%
                          </b>
                        </span>
                        <span>
                          Quick Deposit:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.early_deposit ?? 0}%
                          </b>
                        </span>
                        <span>
                          Exclusive Invite:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.affiliate ?? 0}%
                          </b>
                        </span>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="bg-input relative h-1 w-full rounded-full">
                  <span
                    className="bg-primary absolute top-0 left-0 h-1 rounded-full"
                    style={{
                      width: cashbackQuery.isLoading ? "0%" : tierVolumeProgressPercentage,
                    }}
                  />
                </div>

                <div className="text-foreground-tertiary flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="bg-primary size-3 rounded-full" />
                    <p className="text-foreground">
                      {cashbackQuery.isLoading ? "..." : formatSolAmount(solTraded)}
                    </p>
                    <p className="text-foreground">SOL Traded</p>
                  </div>

                  <p className="text-foreground">
                    Trade {formatSolAmount(solNeededForNextTier)} SOL for{" "}
                    {totalNextTierCashbackRate}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-foreground-tertiary mb-2 font-medium">SOL Earned</p>
              <p className="text-foreground text-xl font-medium">
                {cashbackQuery.isLoading ? "—" : `${formatSolAmount(unclaimedSol)} SOL`}
              </p>
              <p className="text-foreground-tertiary text-xs opacity-60">
                {cashbackQuery.isLoading ? "—" : `${formatSolAmount(claimedSol)} SOL Claimed`}
              </p>
            </CardContent>
          </Card>

          <ClaimRewardsCard type="cashback" />
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <GraphCard
            title="SOL Rewards"
            query={cashbackTimeSeriesQuery}
            tier={cashbackTier}
            setTier={setCashbackTier}
          />
          <GraphCard
            title="Total Volume"
            query={volumeTimeSeriesQuery}
            tier={volumeTier}
            setTier={setVolumeTier}
          />
        </div>
        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="mt-6 flex w-full items-center justify-between">
            <div className="flex max-w-4xl flex-grow flex-col">
              <p className="text-foreground mb-2 text-xl font-semibold">Airdrop Quests</p>
              <p className="text-foreground-tertiary text-base">
                You will receive 10% of referred users' taker fees, less any fee discount they
                receive. Referral rewards apply for a user's first $1B in volume and referral
                discounts apply for a user's first $25M in volume.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-5">
            <MissionsAccordion category={MissionCategory.TRADING} missions={tradingMissions} />
            <MissionsAccordion category={MissionCategory.COMMUNITY} missions={communityMissions} />
            <MissionsAccordion
              category={MissionCategory.GETTING_STARTED}
              missions={gettingStartedMissions}
            />
          </div>
        </FeatureEnabled>
      </div>
    )

  return (
    <>
      <MainTab
        activeTab={mobileView}
        className="mb-4 w-fit p-4"
        tabs={[
          { value: "overview", label: "Rewards" },
          { value: "analytics", label: "Analytics" },
          //   { value: "missions", label: "Missions" },
        ]}
        onChange={setMobileView}
      />

      {mobileView === "overview" && (
        <div className="flex h-full flex-col gap-5 p-6">
          <ClaimRewardsCard type="cashback" />

          <Card className="h-[150px]">
            <CardContent className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-foreground-tertiary">Cashback Tier</p>
                <div className="flex items-center gap-3">
                  {/* <Badge className="h-8" variant="outline">{cashbackQuery.data?.progression.current_tier}</Badge> */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm">
                        {cashbackQuery.isLoading ? "..." : `${totalCashbackRate}%`}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="flex flex-col gap-1 text-xs">
                        <span>
                          Current Tier:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.tier ?? 0}%
                          </b>
                        </span>
                        <span>
                          Quick Deposit:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.early_deposit ?? 0}%
                          </b>
                        </span>
                        <span>
                          Exclusive Invite:{" "}
                          <b className="text-primary">
                            {cashbackQuery.data?.cashback_rate.affiliate ?? 0}%
                          </b>
                        </span>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="bg-input relative h-1 w-full rounded-full">
                  <span
                    className="bg-primary absolute top-0 left-0 h-1 rounded-full"
                    style={{
                      width: cashbackQuery.isLoading ? "0%" : tierVolumeProgressPercentage,
                    }}
                  />
                </div>

                <div className="text-foreground-tertiary flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="bg-primary size-3 rounded-full" />
                    <p className="text-foreground">
                      {cashbackQuery.isLoading ? "..." : formatSolAmount(solTraded)}
                    </p>
                    <p className="text-foreground">SOL Traded</p>
                  </div>

                  <p className="text-foreground">
                    Trade {formatSolAmount(solNeededForNextTier)} SOL for{" "}
                    {totalNextTierCashbackRate}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="h-[150px]">
            <CardContent>
              <p className="text-foreground-tertiary mb-2 font-medium">SOL Earned</p>
              <p className="text-foreground text-xl font-medium">
                {cashbackQuery.isLoading ? "—" : `${formatSolAmount(unclaimedSol)} SOL`}
              </p>
              <p className="text-foreground-tertiary text-xs opacity-60">
                {cashbackQuery.isLoading ? "—" : `${formatSolAmount(claimedSol)} SOL Claimed`}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
      {mobileView === "analytics" && (
        <Carousel opts={{ loop: true }} className="h-full p-4">
          <CarouselContent className="h-full">
            <CarouselItem>
              <GraphCard
                title="SOL Rewards"
                query={cashbackTimeSeriesQuery}
                tier={cashbackTier}
                setTier={setCashbackTier}
              />
            </CarouselItem>
            <CarouselItem>
              <GraphCard
                title="Total Volume"
                query={volumeTimeSeriesQuery}
                tier={volumeTier}
                setTier={setVolumeTier}
              />
            </CarouselItem>
          </CarouselContent>
          <CarouselFooter />
        </Carousel>
      )}

      {/* Missions */}
      <FeatureEnabled featureFlag="QA_TESTING">
        {mobileView === "missions" && (
          <div className="flex h-full flex-col">
            <div className="flex w-full items-center justify-between p-4">
              <div className="flex flex-grow flex-col">
                <p className="text-foreground mb-2 text-base font-semibold lg:text-xl">
                  Airdrop Quests
                </p>
                <p className="text-foreground-tertiary lg:text-base">
                  You will receive 10% of referred users' taker fees, less any fee discount they
                  receive. Referral rewards apply for a user's first $1B in volume and referral
                  discounts apply for a user's first $25M in volume.
                </p>
              </div>
            </div>

            <MainTab
              activeTab={category}
              className="mb-4 w-fit p-4"
              tabs={Object.values(MissionCategory).map((category) => ({
                value: category,
                label: category
                  .split("_")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" "),
              }))}
              onChange={setCategory}
            />

            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-scroll p-4">
              {category === MissionCategory.TRADING && (
                <MissionsAccordion category={MissionCategory.TRADING} missions={tradingMissions} />
              )}

              {category === MissionCategory.COMMUNITY && (
                <MissionsAccordion
                  category={MissionCategory.COMMUNITY}
                  missions={communityMissions}
                />
              )}

              {category === MissionCategory.GETTING_STARTED && (
                <MissionsAccordion
                  category={MissionCategory.GETTING_STARTED}
                  missions={gettingStartedMissions}
                />
              )}
            </div>
          </div>
        )}
      </FeatureEnabled>
    </>
  )
}

export default Cashback
