"use client"

import Head from "next/head"
import { parseAsStringEnum, useQueryState } from "nuqs"

import PerpsSwitch from "../../../components/PerpsSwitch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/Select"

import { Tier, tierLabelMap } from "@shotgun/types"

const GraphCard = ({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children?: React.ReactNode
}) => (
  <div className="border-border-background rounded-2xl border p-4">
    <h2 className="mb-2 text-base">{title}</h2>
    <p className="text-muted-foreground mb-6">{subtitle}</p>
    {children}
  </div>
)

function Referral() {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  return (
    <div className="max-w-container text-destructive-focus mx-auto flex w-full flex-col px-4 py-10 lg:px-0">
      <Head>
        <title>Platform Stats</title>
      </Head>

      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row">
        <h1 className="text-2xl font-semibold">Platform Stats</h1>

        <div className="flex items-center justify-between gap-6">
          <PerpsSwitch />

          <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <GraphCard
          title="Trading Volume"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          {/* <Chart /> */}
        </GraphCard>

        <GraphCard
          title="Number of Perps Trades"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          {/* <Chart /> */}
        </GraphCard>

        <GraphCard title="Users" subtitle="The daily vs cumulative trading volume on Vertex.">
          {/* <Chart /> */}
        </GraphCard>

        <GraphCard
          title="Average Trade Size"
          subtitle="The daily vs cumulative trading volume on Vertex."
        >
          {/* <Chart /> */}
        </GraphCard>
      </div>
    </div>
  )
}

export default Referral
