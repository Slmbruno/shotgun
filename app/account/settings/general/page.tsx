"use client"

import React, { useMemo, useState } from "react"

import { useIsDesktop } from "~/hooks"

import { Button, Switch } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import useAccountStore, { DateFormat } from "~/stores/useAccountStore"

const SettingsToggle = ({ label }: { label: string }) => (
  <div className="flex justify-between">
    <p>{label}</p>
    <Switch defaultChecked className="h-fit" onClick={() => {}} />
  </div>
)

const dateFormatLabelMap: { [key in DateFormat]?: string } = {
  [DateFormat.EN_GB]: "DD / MM / YYYY",
  [DateFormat.EN_US]: "MM / DD / YYYY",
  [DateFormat.EN_ZA]: "YYYY / MM / DD",
}

const GeneralSettingsPage = () => {
  const isDesktop = useIsDesktop()

  const dateFormatState = useAccountStore((s) => s.dateFormat)
  const { formatDate } = useAccountStore((s) => s.actions)

  const [dateFormat, setDateFormat] = useState(dateFormatState)

  const { changedDateFormat, isSettingsChanged } = useMemo(() => {
    let isSettingsChanged = false

    const changedDateFormat = dateFormat !== dateFormatState

    if (changedDateFormat) {
      isSettingsChanged = true
    }

    return { changedDateFormat, isSettingsChanged }
  }, [dateFormat, dateFormatState])

  const handleSubmit = () => {
    if (changedDateFormat) {
      formatDate(dateFormat)
    }
  }

  return (
    <>
      <section className="flex flex-col gap-4 p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">General Settings</p>
        </div>

        <div className="flex items-center justify-between px-3 py-6">
          <p className="whitespace-nowrap">Date Format</p>

          <Select
            defaultValue={dateFormat}
            onValueChange={(val) => setDateFormat(val as DateFormat)}
          >
            <SelectTrigger size={isDesktop ? "default" : "sm"}>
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
      </section>

      {isSettingsChanged && (
        <div className="flex justify-end">
          <Button onClick={handleSubmit}>Save Changes</Button>
        </div>
      )}
    </>
  )
}
export default GeneralSettingsPage
