import React from "react"
import Image from "next/image"

import { useCurrenciesApi } from "~/hooks"
import { Currency, CurrencyData } from "~/hooks/useCurrenciesApi"

import Loader from "~/components/Loader"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { CURRENCIES } from "~/constants/currencies"
import { CurrencyKeys } from "~/types/currencies"
import { cn } from "~/utils"

interface Props {
  selectedCurrency: Currency | null
  onChange: (currency: Currency) => void
  onSubmit: () => void
}

const CurrenciesDialog = ({ selectedCurrency, onChange, onSubmit }: Props) => {
  const { data, isLoading } = useCurrenciesApi()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Image
            alt="currency-image"
            src={CURRENCIES[selectedCurrency?.denom as CurrencyKeys]?.image || ""}
            height={18}
            width={18}
            className="rounded-full border border-border"
          />
          {selectedCurrency?.denom}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose you preferred currency</DialogTitle>
        </DialogHeader>

        <div className="custom-scrollbar -mr-3 flex h-[450px] flex-1 flex-col gap-4 overflow-y-scroll pr-2">
          {isLoading ? (
            <Loader />
          ) : (
            <div className="grid grid-cols-2 gap-6 p-4 sm:grid-cols-3">
              {Object.entries((data?.fiatCurrencies as CurrencyData | undefined) || {})
                .sort()
                .map(([_, curr], index) => (
                  <CurrencyButton
                    key={index}
                    currency={curr}
                    onChange={() => onChange(curr)}
                    isSelected={curr.currency_id === selectedCurrency?.currency_id}
                  />
                ))}
            </div>
          )}

          {/* <Separator />

              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                {Object.entries((data?.defiCurrencies as CurrencyData | undefined) || {})
                  .sort()
                  .map(([_, currency], index) => (
                    <CurrencyButton
                      key={index}
                      currency={currency}
                      isSelected={currency.currency_id === selectedCurrency?.currency_id}
                      onChange={() => onChange(currency)}
                    />
                  ))}
              </div> */}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button onClick={onSubmit} className="w-full">
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function CurrencyButton({
  currency,
  isSelected,
  onChange,
}: {
  currency: Currency
  isSelected: boolean
  onChange: () => void
}) {
  return (
    <Button
      variant="outline"
      disabled={isSelected}
      onClick={onChange}
      className={cn("flex items-center justify-center gap-2 disabled:!opacity-100", {
        "!border-primary !bg-background": isSelected,
      })}
    >
      <Image
        alt=""
        width={20}
        height={20}
        src={CURRENCIES[currency.denom as CurrencyKeys]?.image || ""}
        className="size-5 shrink-0 rounded-full border border-border"
      />
      {currency.denom}
    </Button>
  )
}

export default CurrenciesDialog
