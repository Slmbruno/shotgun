"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronUp, HelpCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { Button, Input, Switch, TabSwitch } from "~/components/ui"
import { Form } from "~/components/ui/Form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap } from "@shotgun/types"

const formSchema = z.object({
  name_9713857298: z.string(),
  name_2775928352: z.string(),
  name_9048513046: z.string(),
})

type Props = {
  address?: string
  showAddress?: boolean
}

const DEFAULTS = [0.01, 0.1, 0.5, 1]

const CopyTradeForm = ({ address, showAddress = true }: Props) => {
  const [showExtendedOptions, setShowExtendedOptions] = useState(false)
  const [activeTab, setActiveTab] = useState("Copy Buy/Sells")
  const [buyTab, setBuyTab] = useState<"Amount" | "Percentage" | "Exact">("Amount")
  const [spendingLimits, setSpendingLimits] = useState(false)
  const [sellTab, setSellTab] = useState<"Amount" | "Percentage">("Amount")
  const [tier, setTier] = useState(Tier.WEEK)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      toast(
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-foreground">{JSON.stringify(values, null, 2)}</code>
        </pre>
      )
    } catch (error) {
      console.error("Form submission error", error)
      toast.error("Failed to submit the form. Please try again.")
    }
  }

  // save in local storage the last trade settings and amount user preferred.
  // so that user does not have to change it everytime he starts a
  // new copy and just edits something specific

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="size-full overflow-auto px-6">
        {showAddress && (
          <div className="space-y-3 py-4">
            <p>Copy From</p>
            <Input value={address} className="shrink-0" />
            <p className="text-text-muted underline">Import multiple wallets</p>
          </div>
        )}

        <div className="space-y-3 py-4">
          <TabSwitch
            role="copyBuySelltab"
            activeTab={activeTab}
            onChange={(tab) => setActiveTab(tab)}
            tabs={[
              { label: "Copy Buy/Sells", value: "Copy Buy/Sells" },
              { label: "Copy Buys Only", value: "Copy Buys Only" },
            ]}
          />

          <p className="pt-4">Buy Options</p>

          <TabSwitch
            role="buyTab"
            activeTab={buyTab}
            onChange={(tab) => setBuyTab(tab)}
            tabs={[
              { label: "Buy Amount", value: "Amount" },
              { label: "Buy Percentage", value: "Percentage" },
              { label: "Buy Exact", value: "Exact" },
            ]}
          />

          {buyTab !== "Exact" && (
            <>
              <Input placeholder={buyTab} sufix="SOL" />
              <div className="flex gap-3">
                {DEFAULTS.map((value, index) => (
                  <Button key={index} variant="outline" className="w-full">
                    {value * (buyTab === "Percentage" ? 100 : 1)}
                    {buyTab === "Percentage" ? " %" : " SOL"}
                  </Button>
                ))}
              </div>

              <div className="text-muted-foreground flex justify-between">
                <p>=$0 (0 SOL)</p>
                <p>Bal: (0 SOL)</p>
              </div>
            </>
          )}

          {activeTab === "Copy Buy/Sells" && (
            <>
              <p className="pt-4">Sell Options</p>

              <TabSwitch
                role="sellTab"
                activeTab={sellTab}
                onChange={(tab) => setSellTab(tab)}
                tabs={[
                  { label: "Sell Amount", value: "Amount" },
                  { label: "Sell Percentage", value: "Percentage" },
                ]}
              />

              <Input placeholder={sellTab} sufix={sellTab === "Amount" ? "SOL" : undefined} />

              <div className="flex gap-3">
                {DEFAULTS.map((value, index) => (
                  <Button key={index} variant="outline" className="w-full">
                    {value * (sellTab === "Percentage" ? 100 : 1)}
                    {sellTab === "Percentage" ? " %" : " SOL"}
                  </Button>
                ))}
              </div>

              <div className="text-muted-foreground flex justify-between">
                <p>=$0 (0 SOL)</p>
                <p>Bal: (0 SOL)</p>
              </div>
            </>
          )}
        </div>

        <div className="py-4">
          <p>Take Profit</p>

          <div className="mt-3 space-y-2">
            <Input placeholder="Please enter the Take Profit ratio" sufix="%" />
            <p className="text-muted-foreground">Estimated Profit: --</p>
            <div className="flex items-center gap-1">
              <p className="text-muted-foreground">Trailing Take Profit</p>
              <HelpCircle className="stroke-background fill-[#5A5C65]" />
              <Switch />
            </div>
          </div>
        </div>

        <div className="py-4">
          <p>Stop Loss</p>

          <div className="mt-3 space-y-2">
            <Input placeholder="Please enter the Stop Loss ratio" sufix="%" />
            <p className="text-muted-foreground">Estimated Profit: --</p>
            <div className="flex items-center gap-1">
              <p className="text-muted-foreground">Trailing Take Profit</p>
              <HelpCircle className="stroke-background fill-[#5A5C65]" />
              <Switch />
            </div>
          </div>
        </div>
        <div className="py-4">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              <p className="text-muted-foreground">Spending Limits</p>
              <HelpCircle className="stroke-background fill-[#5A5C65]" />
              <Switch
                checked={spendingLimits}
                onCheckedChange={() => setSpendingLimits(!spendingLimits)}
              />
            </div>

            {spendingLimits && (
              <div className="flex gap-3">
                <Input placeholder={"Amount"} sufix={"SOL"} />
                <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
                  <SelectTrigger className="lg:w-[120px]">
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
            )}
          </div>
        </div>

        <p className="text-[#5A5C65]">{`Note: If not set take-profit or stop-loss, a market order will be placed immediately. If set any one of them, a strategy order will be generated. You can check it on the trading page->[Auto Orders].`}</p>
      </form>

      <div className="w-full px-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <p className="text-muted-foreground">
              Slippage <span className="text-foreground">AUTO</span>
            </p>
            <p className="text-muted-foreground">
              PRIO <span className="text-foreground">AUTO</span>
            </p>
            <p className="text-muted-foreground">
              MEV <span className="text-foreground">AUTO</span>
            </p>
          </div>

          <button onClick={() => setShowExtendedOptions(!showExtendedOptions)}>
            <ChevronUp />
          </button>
        </div>

        {showExtendedOptions && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between">
              <p className="text-muted-foreground">Slippage</p>

              <div className="flex gap-2">
                <Button variant="outline">Auto</Button>
                <Input value={0} sufix="%" />
              </div>
            </div>

            <div className="flex justify-between">
              <p className="text-muted-foreground">Priority Fee (SOL)</p>

              <div className="flex gap-2">
                <Button variant="outline">x12</Button>
                <Input value={0} sufix="SOL" />
              </div>
            </div>

            <div className="flex justify-between">
              <p className="text-muted-foreground">Trailing Stop Loss</p>
              <Switch />
            </div>
          </div>
        )}
      </div>

      <div className="w-full p-4">
        <Button className="w-full">Confirm</Button>
      </div>
    </Form>
  )
}

export default CopyTradeForm
