import React from "react"
import { useFormContext } from "react-hook-form"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Button, Input, Switch, TabSwitch } from "~/components/ui"
import { FormControl, FormField, FormItem, FormMessage } from "~/components/ui/Form"

import { CopyBuySellOptionKeys } from "@shotgun/types/copy-trade"
import { OrderType } from "@shotgun/types/execution"

const AMOUNT_DEFAULTS = [0.1, 0.5, 1]
const PERCENTAGE_DEFAULTS = [0.5, 1, 5]

type Props = {
  type: OrderType
  options: CopyBuySellOptionKeys
  onOptionsChange: (option: CopyBuySellOptionKeys) => void
  totalSolAmount: number
  totalSolValue: number
}

const TradeOptions = ({ type, options, onOptionsChange, totalSolAmount, totalSolValue }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const form = useFormContext()

  const amountField = type === OrderType.BUY ? "buyAmount" : "sellAmount"

  return (
    <div className="space-y-3">
      <p className="pt-4 text-base font-medium">
        {type === OrderType.BUY ? "Buy" : "Sell"} Options
      </p>

      <TabSwitch
        role={`${type}Tab`}
        activeTab={options}
        onChange={onOptionsChange}
        tabs={[
          {
            label: `${type === OrderType.BUY ? "Buy" : "Sell"} Amount`,
            value: CopyBuySellOptionKeys.FIXED,
          },
          {
            label: `${type === OrderType.BUY ? "Buy" : "Sell"} Percentage`,
            value: CopyBuySellOptionKeys.PERCENT,
          },
          ...(type === OrderType.BUY
            ? [
                {
                  label: "Exact",
                  value: CopyBuySellOptionKeys.EXACT,
                },
              ]
            : []),
        ]}
      />

      {options !== CopyBuySellOptionKeys.EXACT && (
        <>
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-1 gap-3">
              {options === CopyBuySellOptionKeys.FIXED
                ? AMOUNT_DEFAULTS.map((value, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      type="button"
                      className="w-full"
                      onClick={() => form.setValue(amountField, value)}
                    >
                      {value}
                      {" SOL"}
                    </Button>
                  ))
                : PERCENTAGE_DEFAULTS.map((value, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      type="button"
                      className="w-full"
                      onClick={() => form.setValue(amountField, value)}
                    >
                      {value} %
                    </Button>
                  ))}
            </div>

            <FormField
              name={amountField}
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      inputClassname="text-end"
                      placeholder={options}
                      suffix={options === CopyBuySellOptionKeys.FIXED ? "SOL" : "%"}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="text-foreground-tertiary hidden justify-between">
            <p>Bal: {totalSolAmount} SOL</p>
            <p>={formatCurrency(totalSolValue)}</p>
          </div>

          <div className="flex justify-between">
            <p className="text-foreground-tertiary">Slippage</p>

            <div className="flex gap-2">
              <FormField
                control={form.control}
                name={`${type}Slippage`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        suffix="%"
                        inputClassname="text-end"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex justify-between">
            <p className="text-foreground-tertiary">Priority Fee (SOL)</p>

            <div className="flex gap-2">
              <FormField
                control={form.control}
                name={`${type}PriorityFee`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        suffix="SOL"
                        inputClassname="text-end"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-foreground-tertiary">MEV Protection</p>
            <FormField
              control={form.control}
              name={`${type}MevProtection`}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Switch checked={Boolean(field.value)} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default TradeOptions
