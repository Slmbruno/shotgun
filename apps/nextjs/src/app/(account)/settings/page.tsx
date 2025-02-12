"use client"

import React, { useMemo, useState } from "react"
import useAccountStore, { DateFormat } from "node_modules/@shotgun/zustand/src/useAccountStore"

import { Currency } from "~/hooks/useCurrenciesApi"

import CurrenciesDialog from "./_components/CurrenciesDialog"
import { Button, Input, Switch } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { CURRENCIES, FIAT_CURRENCIES } from "@shotgun/constants/currencies"

const dateFormatLabelMap: Partial<Record<DateFormat, string>> = {
  [DateFormat.EN_GB]: "DD / MM / YYYY",
  [DateFormat.EN_US]: "MM / DD / YYYY",
  [DateFormat.EN_ZA]: "YYYY / MM / DD",
}

const GeneralSettingsPage = () => {
  const dateFormatState = useAccountStore((s) => s.dateFormat)
  const { formatDate, updateCurrency } = useAccountStore((s) => s.actions)

  const [dateFormat, setDateFormat] = useState(dateFormatState)
  const currency = useAccountStore((s) => s.currency)
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>({
    currency_id: currency.id ?? "",
    name: currency.key,
    denom: currency.key,
    image: CURRENCIES[currency.key]?.image ?? "",
    price: 1,
  })

  const { changedDateFormat, isSettingsChanged, changedCurrency } = useMemo(() => {
    let isSettingsChanged = false

    const changedDateFormat = dateFormat !== dateFormatState
    const changedCurrency = selectedCurrency.denom !== currency.key

    if (changedDateFormat || changedCurrency) {
      isSettingsChanged = true
    }

    return { changedDateFormat, isSettingsChanged, changedCurrency }
  }, [currency.key, dateFormat, dateFormatState, selectedCurrency.denom])

  const handleSubmit = () => {
    if (changedDateFormat) {
      formatDate(dateFormat)
    }
    if (changedCurrency) {
      const { currency_id: currencyID, denom: currencyKey } = selectedCurrency

      const fiat = FIAT_CURRENCIES[currencyKey]

      updateCurrency({
        id: currencyID || null,
        key: currencyKey,
        symbol: fiat?.symbol,
      })
    }
  }

  return (
    <>
      <section className="flex flex-col gap-4 p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">Account Settings</p>
        </div>

        <div className="flex items-center justify-between">
          <p className="whitespace-nowrap">Date Format</p>

          <Select
            defaultValue={dateFormat}
            onValueChange={(val) => setDateFormat(val as DateFormat)}
          >
            <SelectTrigger size="sm">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(DateFormat).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {dateFormatLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <p className="whitespace-nowrap">Currency</p>
          <CurrenciesDialog
            onSubmit={handleSubmit}
            onChange={(currency: Currency) => setSelectedCurrency(currency)}
            selectedCurrency={selectedCurrency}
          />
        </div>

        <div className="flex items-center justify-between">
          <p>Language</p>
          <p className="text-text-secondary">EN</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Theme</p>
          <p className="text-text-secondary">Dark</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Telegram Account Id:</p>
          <p className="text-text-secondary">tg1641435t623</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Email</p>
          <p className="text-text-secondary">myemail@myemail.com</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Password</p>
          <p className="text-text-secondary">************</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Notifications</p>
          <Switch defaultChecked />
        </div>

        <div className="mt-8 flex justify-between">
          <p className="text-base font-semibold">Gloabl Trade Settings</p>
        </div>

        <div className="flex items-center justify-between">
          <p>Slippage</p>
          <Input className="w-20" value={50} prefix="%" />
        </div>

        <div className="flex items-center justify-between">
          <p>MEV protection</p>
          <Switch defaultChecked />
        </div>

        {isSettingsChanged && (
          <div className="mt-8 flex justify-end">
            <Button onClick={handleSubmit}>Save Changes</Button>
          </div>
        )}
      </section>
    </>
  )
}
export default GeneralSettingsPage
