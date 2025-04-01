"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useSpotTradeDetailsQuery } from "@shotgun/hooks/spot"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import { Cell } from "~/components/tableCells"
import { Image, Separator } from "~/components/ui"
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
  <div className="flex items-center justify-between py-2">{children}</div>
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
        <SheetHeader>
          <DialogTitle>Trade Details</DialogTitle>
          <SheetDescription />
        </SheetHeader>

        <div className="flex items-center gap-2 border-y border-border-background p-4">
          <Image
            alt=""
            className="size-6 rounded-full border border-border"
            src={spotQuery.data?.token.image ?? undefined}
          />
          {spotQuery.data && (
            <p className="text-base">
              {spotQuery.data.token.denom ?? formatAddress(spotQuery.data.token.token_address)}
            </p>
          )}
        </div>

        <SpotChart query={spotQuery} />

        <div className="flex w-full gap-4 p-4">
          <div className="w-full">
            {spotQuery.data && (
              <p className="text-base font-bold text-[#80C69A]">
                <Cell value={spotQuery.data.realized_pnl} />
                <span className="text-xs font-normal">
                  <Cell value={spotQuery.data.realized_roi} percentage />
                </span>
              </p>
            )}

            <p className="text-muted-foreground">Realized PnL</p>
          </div>

          <div className="w-full">
            {spotQuery.data && (
              <p className="text-base font-bold text-red-500">
                <Cell value={spotQuery.data.unrealized_pnl} />
                <span className="text-xs font-normal">
                  <Cell value={spotQuery.data.unrealized_roi} percentage />
                </span>
              </p>
            )}
            <p className="text-muted-foreground">Unrealized PnL</p>
          </div>

          <FeatureEnabled featureFlag="QA_TESTING">
            <BuySellDialog />
          </FeatureEnabled>
        </div>

        <MainTab
          role="trade-sheet-tab"
          color="bg-primary"
          className="border-b border-border-background"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
        />

        {activeTab === "Trade Details" ? (
          <div className="custom-scrollbar overflow-auto px-4 py-2">
            <Wrapper>
              <p className="text-muted-foreground">Bought</p>
              <p>
                <span className="text-xs text-muted-foreground">
                  {spotQuery.data &&
                    `(${formatAmount(spotQuery.data.buy_amount, { abbreviate: true })} ${spotQuery.data.token.denom ?? formatAddress(spotQuery.data.token.token_address)}) `}
                </span>
                {formatCurrency(
                  spotQuery.data ? spotQuery.data.buy_amount * spotQuery.data.avg_buy_price : 0,
                  {
                    abbreviate: true,
                  }
                )}
              </p>
            </Wrapper>

            <Wrapper>
              <p className="text-muted-foreground">Sold</p>

              {spotQuery.data && (
                <p>
                  <span className="text-xs text-muted-foreground">
                    ({formatAmount(spotQuery.data.sell_amount, { abbreviate: true })}{" "}
                    {spotQuery.data.token.denom ??
                      formatAddress(spotQuery.data.token.token_address)}
                    ){" "}
                  </span>
                  {formatCurrency(spotQuery.data.sell_amount * spotQuery.data.avg_sell_price, {
                    abbreviate: true,
                  })}
                </p>
              )}
            </Wrapper>

            <Wrapper>
              <p className="text-muted-foreground">Avg BUY Price</p>
              {spotQuery.data && (
                <p>{formatCurrency(spotQuery.data.avg_buy_price, { precision: 3 })}</p>
              )}
            </Wrapper>

            <Wrapper>
              <p className="text-muted-foreground">Avg SELL Price</p>
              {spotQuery.data && (
                <p>{formatCurrency(spotQuery.data.avg_sell_price, { precision: 3 })}</p>
              )}
            </Wrapper>

            <Separator className="my-1.5" />

            <Wrapper>
              <p className="text-muted-foreground">
                Transaction Ratio <span className="text-red-400">(30d)</span>
              </p>

              {spotQuery.data && (
                <p className="text-[#80C69A]">
                  {spotQuery.data.thirty_day_txs.buy} /{" "}
                  <span className="text-[#E57070]">{spotQuery.data.thirty_day_txs.sell}</span>
                </p>
              )}
            </Wrapper>

            <Wrapper>
              <p className="text-muted-foreground">Holdings</p>
              {spotQuery.data && <p>{formatCurrency(spotQuery.data.holdings_in_usd)}</p>}
            </Wrapper>

            <Separator className="my-1.5" />

            <Wrapper>
              <p className="text-muted-foreground">First Entry: Price</p>
              {spotQuery.data && (
                <p>{formatCurrency(spotQuery.data.first_entry_price, { precision: 3 })}</p>
              )}
            </Wrapper>
            <Wrapper>
              <p className="text-muted-foreground">First Entry: Size</p>

              {spotQuery.data && (
                <p>
                  <span className="text-muted-foreground">
                    {formatAmount(spotQuery.data.first_entry_size, {
                      abbreviate: true,
                    })}{" "}
                    {spotQuery.data.token.denom}{" "}
                  </span>
                  {formatCurrency(
                    spotQuery.data.first_entry_size * spotQuery.data.first_entry_price
                  )}
                </p>
              )}
            </Wrapper>

            <Separator className="my-1.5" />

            <Wrapper>
              <p className="text-muted-foreground">Duration</p>
              {spotQuery.data && <p>{getTimeDifference(spotQuery.data.first_action_timestamp)}</p>}
            </Wrapper>

            <Wrapper>
              <p className="text-muted-foreground">Trader</p>
              <a
                href={`https://solscan.io/account/${spotQuery.data?.wallet_address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-1 lg:gap-2"
              >
                <Identicon size={16} string={spotQuery.data?.wallet_address ?? ""} />
                <p className="text-[#5689D6] underline">
                  {formatAddress(spotQuery.data?.wallet_address ?? "")}
                </p>
                <ArrowUpRight className="size-3 text-muted-foreground" />
              </a>
            </Wrapper>
          </div>
        ) : (
          <SpotHistoryTable tokenAddress={tokenAddress} walletAddress={walletAddress} />
        )}
      </SheetContent>
    </Sheet>
  )
}

export default SpotTradeDetailsSheet
