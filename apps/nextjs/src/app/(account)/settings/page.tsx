"use client"

import React, { useMemo, useState } from "react"
import { Edit } from "lucide-react"
import { useTheme } from "next-themes"
import useAccountStore, { DateFormat } from "node_modules/@shotgun/zustand/src/useAccountStore"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useUpdateUserSettingsMutation } from "@shotgun/hooks/account"
import { useAffiliateQuery } from "@shotgun/hooks/referrals"

import CurrenciesDialog from "./_components/CurrenciesDialog"
import ManageWallets from "./_components/ManageWallets"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"
import { Button, Image, Input, Separator, Switch, TabSwitch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { CURRENCIES, FIAT_CURRENCIES } from "@shotgun/constants/currencies"
import { Currency } from "@shotgun/types/currencies"

import { apiBaseUrl } from "~/constants"

const dateFormatLabelMap: Partial<Record<DateFormat, string>> = {
  [DateFormat.EN_GB]: "DD / MM / YYYY",
  [DateFormat.EN_US]: "MM / DD / YYYY",
  [DateFormat.EN_ZA]: "YYYY / MM / DD",
}

const tabs = ["account", "wallet-management"] as const

const GeneralSettingsPage = () => {
  const [{ tab }, setParams] = useQueryStates({
    tab: parseAsStringLiteral(tabs).withDefault("account"),
  })

  const { theme, setTheme } = useTheme()

  const profile = useAccountStore((s) => s.profile)
  const authToken = useAccountStore((s) => s.authToken)
  const dateFormatState = useAccountStore((s) => s.dateFormat)

  const { formatDate, updateCurrency } = useAccountStore((s) => s.actions)
  const [dateFormat, setDateFormat] = useState(dateFormatState)

  const { mutate: updateSettings } = useUpdateUserSettingsMutation(apiBaseUrl)

  const currency = useAccountStore((s) => s.currency)

  const affiliateQuery = useAffiliateQuery(apiBaseUrl, authToken ?? "")

  const [selectedCurrency, setSelectedCurrency] = useState<Currency>({
    currency_id: currency.id ?? "",
    name: currency.key,
    denom: currency.key,
    image: CURRENCIES[currency.key]?.image ?? "",
    price: 1,
  })

  // TODO
  const { changedDateFormat, changedCurrency } = useMemo(() => {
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

    updateSettings({ settings: JSON.stringify({ dateFormat, currency }) })
  }

  const referralLink = `${window.location.origin}?referral_code=${affiliateQuery.data?.affiliate_code ?? ""}`

  return (
    <div className="max-w-container mx-auto flex size-full flex-col">
      <div className="border-border w-fit border-b">
        <MainTab
          activeTab={tab}
          className="text-base lg:w-fit"
          onChange={(val) => setParams({ tab: val })}
          tabs={[
            { label: "Account", value: "account" },
            { label: "Wallet Management", value: "wallet-management" },
          ]}
        />
      </div>

      <div className="px-3 py-6">
        {tab === "account" ? (
          <>
            <section className="flex flex-col">
              <div className="mb-7">
                <h2 className="text-xl font-semibold">General Preferences</h2>
                <p className="text-muted-foreground">
                  General notifications keep you updated on key account events and activities.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="font-semibold whitespace-nowrap">Date Format</p>
                    <p className="text-muted-foreground">{dateFormatLabelMap[dateFormat]}</p>
                  </div>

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
                  <div className="space-y-2">
                    <p className="font-semibold whitespace-nowrap">Currency</p>
                    <div className="flex items-center gap-2">
                      <Image className="size-4" src={CURRENCIES[currency.key]?.image} />
                      <p className="text-muted-foreground">{currency.key}</p>
                    </div>
                  </div>

                  <CurrenciesDialog
                    onSubmit={() => {}}
                    onChange={(currency: Currency) => setSelectedCurrency(currency)}
                    selectedCurrency={selectedCurrency}
                  />
                </div>

                <FeatureEnabled featureFlag="QA_TESTING">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="font-semibold whitespace-nowrap">Language</p>
                      <div className="flex items-center gap-2">
                        <Image className="size-4" src={undefined} />
                        <p className="text-muted-foreground">EN</p>
                      </div>
                    </div>

                    <button className="flex items-center gap-2">
                      <Edit className="size-4" /> Edit
                    </button>
                  </div>
                </FeatureEnabled>

                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="font-semibold whitespace-nowrap">Theme</p>
                    <p className="text-muted-foreground">Dark</p>
                  </div>

                  <TabSwitch
                    tabs={[
                      { label: "System", value: "system" },
                      { label: "Light", value: "light" },
                      { label: "Dark", value: "dark" },
                      { label: "ACL Blue", value: "acl-blue" },
                    ]}
                    activeTab={theme ?? "System"}
                    onChange={(tab) => setTheme(tab)}
                  />
                </div>
              </div>
            </section>

            <Separator className="my-6" />

            <section className="flex flex-col">
              <div className="mb-7">
                <h2 className="text-xl font-semibold">Account Credentials</h2>
                <p className="text-muted-foreground">
                  Update your password to keep your account secure.
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="font-semibold whitespace-nowrap">Email</p>
                  <div className="flex items-center gap-2">
                    <Image className="size-4" src="/Google.png" />
                    <p className="text-muted-foreground">{profile?.email}</p>
                  </div>
                </div>

                <FeatureEnabled featureFlag="QA_TESTING">
                  <div className="space-y-2">
                    <p className="font-semibold whitespace-nowrap">Linked Telegram</p>
                    <div className="flex items-center gap-2">
                      <Image className="size-4" src="/Telegram.png" />
                      <p className="text-muted-foreground">Shotgun.fun</p>
                    </div>
                  </div>
                </FeatureEnabled>

                {affiliateQuery.data && (
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="font-semibold whitespace-nowrap">Referral Link</p>
                      <p className="text-muted-foreground">{referralLink}</p>
                    </div>

                    <CopyButton text={referralLink} />
                  </div>
                )}

                <FeatureEnabled featureFlag="QA_TESTING">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">Notifications</p>
                    <Switch defaultChecked />
                  </div>
                </FeatureEnabled>
              </div>
            </section>

            <FeatureEnabled featureFlag="QA_TESTING">
              <Separator className="my-6" />

              <section className="flex flex-col">
                <div className="mb-7">
                  <h2 className="text-xl font-semibold">Global Trade Settings</h2>
                  <p className="text-muted-foreground">
                    General notifications keep you updated on key account events and activities.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="mt-8 flex justify-between">
                    <p className="text-base font-semibold">Global Trade Settings</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="font-semibold whitespace-nowrap">Slippage</p>
                      <p className="text-muted-foreground"></p>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline">Auto</Button>
                      <Input value={0} sufix="%" className="w-24" onChange={() => {}} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="font-semibold whitespace-nowrap">MEV</p>
                      <p className="text-muted-foreground">OFF</p>
                    </div>

                    <Switch />
                  </div>
                </div>
              </section>
            </FeatureEnabled>

            {(changedCurrency || changedDateFormat) && (
              <div className="mt-8 flex justify-end">
                <Button onClick={handleSubmit}>Save Preferences</Button>
              </div>
            )}
          </>
        ) : (
          <ManageWallets />
        )}
      </div>
    </div>
  )
}
export default GeneralSettingsPage
