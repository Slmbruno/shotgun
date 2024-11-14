import React, { useMemo, useState } from "react"
import { DialogClose } from "@radix-ui/react-dialog"

import { useIsDesktop } from "~/hooks"

import { useAccountStore } from "~/stores"
import { DateFormat } from "~/stores/useAccountStore"
import { Button } from "./ui"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/Dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/Select"

const dateFormatLabelMap: { [key in DateFormat]?: string } = {
  [DateFormat.EN_GB]: "DD / MM / YYYY",
  [DateFormat.EN_US]: "MM / DD / YYYY",
  [DateFormat.EN_ZA]: "YYYY / MM / DD",
}

type Props = {
  open: boolean
  onOpenChange: () => void
}

const SettingsDialog = ({ open, onOpenChange }: Props) => {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => !isDesktop && e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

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

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" disabled={!isSettingsChanged} onClick={handleSubmit}>
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SettingsDialog
