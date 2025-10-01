"use client"

import React, { useState } from "react"
import { useAbly, useConnectionStateListener } from "ably/react"
import { Activity, ChartBar, LineChart, Settings2, Wallet } from "lucide-react"
import DiscordIcon from "public/socials/DiscordIcon"
import XIcon from "public/socials/XIcon"

import { useDateFormatter } from "@shotgun/hooks"

import TradePresetsDialog from "~/app/_trending/_components/TradePresetsDialog"

import { TimezoneId, timezoneMapping } from "@shotgun/constants"
import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import FeesPopover from "./FeesPopover"
import { Button, Separator } from "./ui"
import { Badge } from "./ui/Badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"
import WalletsDropdown from "./WalletsDropdown"

function getPresetLabel(preset: string) {
  return preset.replace("P", "Preset ")
}

const COMMON_TIMEZONES: { value: TimezoneId; label: string }[] = Object.entries(
  timezoneMapping
).map(([key, value]) => ({ value: key as TimezoneId, label: `(${value.offset}) ${value.name}` }))

const FooterBar = () => {
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const showPnLTracker = useSettingsStore((s) => s.pnlTracker)
  const setShowPnLTracker = useSettingsStore((s) => s.actions.setShowPnLTracker)

  const showWalletTracker = useSettingsStore((s) => s.walletTracker)
  const setShowWalletTracker = useSettingsStore((s) => s.actions.setShowWalletTracker)

  const showTrenches = useSettingsStore((s) => s.trenches)
  const setShowTrenches = useSettingsStore((s) => s.actions.setShowTrenches)

  const showTopMovers = useSettingsStore((s) => s.topMovers)
  const setShowTopMovers = useSettingsStore((s) => s.actions.setShowTopMovers)

  const { timeZone, setTimeZone } = useDateFormatter()

  const currentTimezone = (() => {
    const tz = timezoneMapping[timeZone]

    // can fail if timeZone not in timezoneMapping
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!tz) return timezoneMapping["Etc/UTC"]

    return tz
  })()

  const ably = useAbly()

  const [connectionState, setConnectionState] = useState(ably.connection.state)

  useConnectionStateListener((stateChange) => {
    setConnectionState(stateChange.current)
  })

  return (
    <div className="bg-background fixed right-0 bottom-0 left-0 hidden h-[var(--spacing-footer)] items-center justify-between border-t px-6 py-1.5 lg:flex">
      <div className="flex items-center gap-2">
        <TradePresetsDialog>
          <Badge variant="primary" className="gap-1">
            <Settings2 size={12} /> {getPresetLabel(activePreset)}
          </Badge>
        </TradePresetsDialog>

        <WalletsDropdown size="sm" perps />

        <Button
          size="sm"
          variant="ghost"
          className={cn({ "text-foreground": showPnLTracker })}
          onClick={() => setShowPnLTracker(!showPnLTracker)}
        >
          <LineChart className="size-3" />
          PnL Tracker
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className={cn({ "text-foreground": showWalletTracker })}
          onClick={() => setShowWalletTracker(!showWalletTracker)}
        >
          <Wallet size={12} />
          Wallet Tracker
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className={cn({ "text-foreground": showTrenches })}
          onClick={() => setShowTrenches(!showTrenches)}
        >
          <Activity size={12} />
          Trenches
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className={cn({ "text-foreground": showTopMovers })}
          onClick={() => setShowTopMovers(!showTopMovers)}
        >
          <ChartBar size={12} />
          Top Movers
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <FeesPopover />

        <Badge variant="positive" className="gap-1">
          <div className="bg-positive/40 animate relative flex size-3 items-center gap-1 rounded-full">
            <div className="text-positive bg-positive absolute-center size-2 animate-ping rounded-full" />
          </div>
          <p>Status: {connectionState}!</p>
        </Badge>

        <Separator orientation="vertical" className="h-3" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              {currentTimezone.offset}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="h-[400px] w-56 overflow-y-auto">
            <DropdownMenuLabel>Select Timezone</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={timeZone}
              onValueChange={(value) => setTimeZone(value as TimezoneId)}
              className="overflow-y-auto"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <DropdownMenuRadioItem
                  key={tz.value}
                  value={tz.value}
                  className="cursor-pointer hover:!bg-gray-100 dark:hover:!bg-gray-800"
                >
                  {tz.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-4">
          <a
            className="flex items-center gap-1"
            href={SOCIAL_LINKS.DISCORD}
            target="_blank"
            rel="noopener noreferrer"
          >
            <DiscordIcon className="fill-foreground-secondary hover:fill-foreground size-4" />
          </a>

          <a
            className="flex items-center gap-1"
            href={SOCIAL_LINKS.TWITTER}
            target="_blank"
            rel="noopener noreferrer"
          >
            <XIcon className="fill-foreground-secondary hover:fill-foreground size-4" />
          </a>
        </div>
      </div>
    </div>
  )
}

export default FooterBar
