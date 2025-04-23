"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useSpotTradeDetailsQuery } from "@shotgun/hooks/spot"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"
import { Cell } from "~/components/tableCells"
import { Image, Separator } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { DialogTitle } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader } from "~/components/ui/Sheet"

import { ChainKeys } from "@shotgun/types/chains"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import SpotChart from "../SpotChart"
import SpotHistoryTable from "../SpotHistoryTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-1 flex-col gap-2">{children}</div>
)

const tabs = ["Trade Details", "Trade History"] as const
type Tab = (typeof tabs)[number]

interface Props {
  tokenAddress: string
  isOpen: boolean
  onClose: () => void
}

//TODO: Add loading states
const SpotTradeDetailsSheet = ({ tokenAddress, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")

  const { address: walletAddress } = useParams<{ address: string }>()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const spotQuery = useSpotTradeDetailsQuery(spotApiBaseUrl, {
    chain: ChainKeys.SOLANA,
    tokenAddress,
    walletAddress,
  })

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className="flex h-[92%] flex-col lg:h-full"
      >
        <div className="flex size-full flex-col">
          <SheetHeader>
            <DialogTitle>Trade Details</DialogTitle>
            <SheetDescription />
          </SheetHeader>

          <div className="border-border flex items-center justify-between border-y px-4 py-3">
            <div className="flex items-center gap-1.5">
              <Image
                alt=""
                className="size-5 shrink-0 rounded-full"
                src={spotQuery.data?.token.image ?? undefined}
              />
              {spotQuery.data && (
                <p className="text-xs font-semibold">
                  {spotQuery.data.token.denom ?? formatAddress(spotQuery.data.token.token_address)}
                </p>
              )}
              <CopyButton text={spotQuery.data?.token.token_address ?? ""} size={12} />
            </div>
          </div>

          <SpotChart query={spotQuery} />

          <div className="flex w-full gap-4 p-4">
            <div className="w-full">
              <p className="text-muted-foreground">Realized PnL</p>

              {spotQuery.data && (
                <div className="flex items-center gap-2 text-base font-bold">
                  <Cell value={spotQuery.data.realized_pnl} />
                  <span className="text-xs font-normal">
                    <Cell value={spotQuery.data.realized_roi} percentage />
                  </span>
                </div>
              )}
            </div>

            <div className="w-full">
              <p className="text-muted-foreground">Unrealized PnL</p>

              {spotQuery.data && (
                <div className="flex items-center gap-2 text-base font-bold">
                  <Cell value={spotQuery.data.unrealized_pnl} />
                  <span className="text-xs font-normal">
                    <Cell value={spotQuery.data.unrealized_roi} percentage />
                  </span>
                </div>
              )}
            </div>

            <FeatureEnabled featureFlag="QA_TESTING">
              <BuySellDialog />
            </FeatureEnabled>
          </div>

          <MainTab
            role="spot-trade-details-sheet-tab"
            className="mt-2 border-b border-white/[0.03]"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar flex flex-col gap-3 overflow-auto px-4 py-5">
              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-muted-foreground">Bought</p>
                  <p className="font-medium">
                    {formatCurrency(
                      spotQuery.data ? spotQuery.data.buy_amount * spotQuery.data.avg_buy_price : 0,
                      {
                        abbreviate: true,
                      }
                    )}
                    {"  "}
                    <span className="text-xs font-normal">
                      {spotQuery.data &&
                        `${formatAmount(spotQuery.data.buy_amount, { abbreviate: true })} ${spotQuery.data.token.denom ?? formatAddress(spotQuery.data.token.token_address)}`}
                    </span>
                  </p>
                </Wrapper>
                <Wrapper>
                  <p className="text-muted-foreground">Sold</p>

                  {spotQuery.data && (
                    <p className="font-medium">
                      {formatCurrency(spotQuery.data.sell_amount * spotQuery.data.avg_sell_price, {
                        abbreviate: true,
                      })}
                      {"  "}
                      <span className="text-xs font-normal">
                        {formatAmount(spotQuery.data.sell_amount, { abbreviate: true })}{" "}
                        {spotQuery.data.token.denom ??
                          formatAddress(spotQuery.data.token.token_address)}
                      </span>
                    </p>
                  )}
                </Wrapper>
              </div>

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-muted-foreground">Avg BUY Price</p>
                  {spotQuery.data && (
                    <p className="font-medium">
                      {formatCurrency(spotQuery.data.avg_buy_price, { precision: 3 })}
                    </p>
                  )}
                </Wrapper>

                <Wrapper>
                  <p className="text-muted-foreground">Avg SELL Price</p>
                  {spotQuery.data && (
                    <p className="font-medium">
                      {formatCurrency(spotQuery.data.avg_sell_price, { precision: 3 })}
                    </p>
                  )}
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-muted-foreground">First Entry Price</p>
                  {spotQuery.data && (
                    <p className="font-medium">
                      {formatCurrency(spotQuery.data.first_entry_price, { precision: 3 })}
                    </p>
                  )}
                </Wrapper>
                <Wrapper>
                  <p className="text-muted-foreground">First Entry Size</p>

                  {spotQuery.data && (
                    <p className="font-medium">
                      {formatCurrency(
                        spotQuery.data.first_entry_size * spotQuery.data.first_entry_price
                      )}{" "}
                      <span className="text-muted-foreground text-xs font-normal">
                        {formatAmount(spotQuery.data.first_entry_size, {
                          abbreviate: true,
                        })}{" "}
                        {spotQuery.data.token.denom}
                      </span>
                    </p>
                  )}
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-muted-foreground">Holdings</p>
                  {spotQuery.data && (
                    <p className="font-medium">{formatCurrency(spotQuery.data.holdings_in_usd)}</p>
                  )}
                </Wrapper>

                <Wrapper>
                  <p className="text-muted-foreground">
                    Txs Ratio <span className="text-muted-foreground">(30d)</span>
                  </p>

                  {spotQuery.data && (
                    <p className="text-muted-foreground">
                      <span className="text-positive-foreground">
                        {spotQuery.data.thirty_day_txs.buy}
                      </span>
                      {" / "}
                      <span className="text-destructive-foreground">
                        {spotQuery.data.thirty_day_txs.sell}
                      </span>
                    </p>
                  )}
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-muted-foreground">Duration</p>
                  {spotQuery.data && (
                    <p className="font-medium">
                      {getTimeDifference(spotQuery.data.first_action_timestamp)}
                    </p>
                  )}
                </Wrapper>
                <Wrapper>
                  <p className="text-muted-foreground">Token</p>
                  <a
                    href={`https://solscan.io/token/${spotQuery.data?.token.token_address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group text-muted-foreground flex items-center gap-1 lg:gap-2"
                  >
                    <Image
                      alt=""
                      src="/Solscan-logo2.svg"
                      className="fill-muted-foreground group-hover:fill-foreground size-5"
                    />
                    <p className="underline">Solscan</p>
                    <ArrowUpRight className="size-3" />
                  </a>
                </Wrapper>
              </div>
            </div>
          ) : (
            <SpotHistoryTable tokenAddress={tokenAddress} walletAddress={walletAddress} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default SpotTradeDetailsSheet
