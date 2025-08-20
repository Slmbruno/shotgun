"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Button, Input, Switch, TabSwitch } from "~/components/ui"
import { Form, FormControl, FormField, FormItem, FormMessage } from "~/components/ui/Form"

import { ChainKeys } from "@shotgun/types/chains"
import { CopyBuySellOptionKeys, CopyTrade } from "@shotgun/types/copy-trade"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { CTPresetKey } from "@shotgun/zustand/useSettingsStore"

import TradeOptions from "./TradeOptions"

const formSchema = z.object({
  address: z.string(),
  name: z.string().optional(),
  buyAmount: z.number(),
  sellAmount: z.number(),
  spendingLimitAmount: z.number().optional(),
  buySlippage: z.string(),
  sellSlippage: z.string(),
  buyPriorityFee: z.string(),
  sellPriorityFee: z.string(),
  buyMevProtection: z.boolean(),
  sellMevProtection: z.boolean(),
})

type Props = {
  address?: string
  showAddress?: boolean
}

const CopyTradeForm = ({ address, showAddress = true }: Props) => {
  const [spendingLimits, setSpendingLimits] = useState(false)
  const [activeTab, setActiveTab] = useState("Copy Buy/Sells")
  const [buyOptions, setBuyOptions] = useState(CopyBuySellOptionKeys.FIXED)
  const [sellOptions, setSellOptions] = useState(CopyBuySellOptionKeys.FIXED)

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  // const copyTradeMutation = useCreateCopyTradeMutation(executionApiBaseUrl)

  const { balancesByWallet } = useWalletDataClient()
  const totalSolAmount = balancesByWallet[primaryWallet ?? ""]?.solAmount ?? 0
  const totalSolValue = balancesByWallet[primaryWallet ?? ""]?.solValue ?? 0

  const ctActivePreset = useSettingsStore((s) => s.copyTrading.ctActivePreset)
  const { setCTActivePreset } = useSettingsStore((s) => s.actions)

  const { buy, sell } = useSettingsStore((s) => s.copyTrading.ctPresets[ctActivePreset])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      address: address ?? "",
      spendingLimitAmount: 0,
      buyAmount: 0,
      buySlippage: buy.slippage,
      buyPriorityFee: buy.prioFee,
      buyMevProtection: buy.antiMEV,
      sellAmount: 0,
      sellSlippage: sell.slippage,
      sellPriorityFee: sell.prioFee,
      sellMevProtection: sell.antiMEV,
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values)

    const copyTrade: CopyTrade = {
      copy_trade_name: primaryWallet ?? "",
      copy_from_wallet: {
        address: address ?? "",
        chain: ChainKeys.SOLANA,
      },
      copy_wallet: {
        address: primaryWallet ?? "",
        chain: ChainKeys.SOLANA,
      },
      perps_settings: undefined,
      spot_settings: {
        is_active: true,
        copy_buys: true,
        copy_sells: activeTab === "Copy Buy/Sells" ? true : false,
        spending_limit_data: {
          spending_limit_settings: {
            spending_limit_value: values.spendingLimitAmount ?? 0,
          },
          spending_limit_state: undefined,
        },
        buy_settings: {
          anti_mev: values.buyMevProtection,
          use_bloxroute:
            values.buyPriorityFee && Number(values.buyPriorityFee) > 0.001 ? true : false,
          gas_fee: Number(values.buyPriorityFee) * 10 ** 9,
          prio_fee: Number(values.buyPriorityFee) * 10 ** 9,
          slippage: Number(values.buySlippage) / 100,
          trade_option: buyOptions,
          fixed_amount: values.buyAmount,
          trade_percentage: values.buyAmount ? values.buyAmount / 100 : null,
        },
        sell_settings: {
          anti_mev: values.sellMevProtection,
          use_bloxroute:
            values.sellPriorityFee && Number(values.sellPriorityFee) > 0.001 ? true : false,
          gas_fee: Number(values.sellPriorityFee) * 10 ** 9,
          prio_fee: Number(values.sellPriorityFee) * 10 ** 9,
          slippage: Number(values.sellSlippage) / 100,
          trade_option: sellOptions,
          fixed_amount: values.sellAmount,
          trade_percentage: values.sellAmount ? values.sellAmount / 100 : null,
        },
      },
    }

    try {
      toast.success("Copy Trade created successfully")
      console.log("copyTrade", copyTrade)
      // copyTradeMutation.mutate(copyTrade)
    } catch (error) {
      console.error("Form submission error", error)
      toast.error("Failed to submit the form. Please try again.")
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex size-full flex-col overflow-auto"
      >
        <div className="flex-1 px-6">
          {showAddress && (
            <div className="space-y-3 py-4">
              <p>Copy From</p>
              <FormField
                name="address"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    {/* <FormLabel>Wallet Name</FormLabel> */}
                    <FormControl>
                      <Input placeholder="Name your wallet" {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                {/* <FormLabel>Wallet Name</FormLabel> */}
                <FormControl>
                  <Input placeholder="Name your Copy Trade" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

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

            <TabSwitch
              role="ctPresetTab"
              activeTab={ctActivePreset}
              onChange={(tab) => setCTActivePreset(tab)}
              tabs={[
                { label: "CT1", value: CTPresetKey.CT1 },
                { label: "CT2", value: CTPresetKey.CT2 },
                { label: "CT3", value: CTPresetKey.CT3 },
              ]}
            />

            <TradeOptions
              type="buy"
              options={buyOptions}
              onOptionsChange={setBuyOptions}
              totalSolAmount={totalSolAmount}
              totalSolValue={totalSolValue}
            />

            {activeTab === "Copy Buy/Sells" && (
              <TradeOptions
                type="sell"
                options={sellOptions}
                onOptionsChange={setSellOptions}
                totalSolAmount={totalSolAmount}
                totalSolValue={totalSolValue}
              />
            )}
          </div>

          <div className="py-4">
            <div className="flex h-9 items-center justify-between gap-1">
              <div className="flex items-center gap-4">
                <p className="text-foreground-tertiary">Spending Limits</p>
                <Switch
                  checked={spendingLimits}
                  onCheckedChange={() => setSpendingLimits(!spendingLimits)}
                />
              </div>

              {spendingLimits && (
                <div className="flex gap-3">
                  <FormField
                    control={form.control}
                    name="spendingLimitAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            suffix="SOL"
                            placeholder="Pick a limit"
                            inputClassname="text-end"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>
          </div>

          <p className="text-[#5A5C65]">{`Note: If not set take-profit or stop-loss, a market order will be placed immediately. If set any one of them, a strategy order will be generated. You can check it on the trading page->[Auto Orders].`}</p>
        </div>

        <div className="mt-auto w-full p-4">
          <Button className="mt-auto w-full" disabled type="submit">
            Confirm Copy Trade
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default CopyTradeForm
