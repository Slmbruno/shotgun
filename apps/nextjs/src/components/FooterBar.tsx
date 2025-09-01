"use client"

import React, { useState } from "react"
import { useAbly, useConnectionStateListener } from "ably/react"
import { Settings2 } from "lucide-react"
import DiscordIcon from "public/socials/DiscordIcon"
import XIcon from "public/socials/XIcon"
import { TimezoneId } from "public/static/charting_library/charting_library"

import { useDateFormatter } from "@shotgun/hooks"

import TradePresetsDialog from "~/app/trending/_components/TradePresetsDialog"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { useSettingsStore } from "@shotgun/zustand"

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

// Timezone mapping with UTC offsets and display names
const timezoneMapping: Record<TimezoneId, { offset: string; name: string }> = {
  "Etc/UTC": { offset: "UTC", name: "UTC" },
  exchange: { offset: "UTC", name: "Exchange" },
  "Pacific/Honolulu": { offset: "UTC-10", name: "Honolulu" },
  "America/Anchorage": { offset: "UTC-8", name: "Anchorage" },
  "America/Juneau": { offset: "UTC-8", name: "Juneau" },
  "America/Los_Angeles": { offset: "UTC-7", name: "Los Angeles" },
  "America/Vancouver": { offset: "UTC-7", name: "Vancouver" },
  "America/Phoenix": { offset: "UTC-7", name: "Phoenix" },
  "US/Mountain": { offset: "UTC-6", name: "Mountain" },
  "America/Mexico_City": { offset: "UTC-6", name: "Mexico City" },
  "America/El_Salvador": { offset: "UTC-6", name: "San Salvador" },
  "America/Chicago": { offset: "UTC-5", name: "Chicago" },
  "America/Lima": { offset: "UTC-5", name: "Lima" },
  "America/Bogota": { offset: "UTC-5", name: "Bogota" },
  "America/New_York": { offset: "UTC-4", name: "New York" },
  "America/Toronto": { offset: "UTC-4", name: "Toronto" },
  "America/Caracas": { offset: "UTC-4", name: "Caracas" },
  "America/Santiago": { offset: "UTC-4", name: "Santiago" },
  "America/Sao_Paulo": { offset: "UTC-3", name: "Sao Paulo" },
  "America/Argentina/Buenos_Aires": { offset: "UTC-3", name: "Buenos Aires" },
  "Atlantic/Reykjavik": { offset: "UTC", name: "Reykjavik" },
  "Africa/Casablanca": { offset: "UTC+1", name: "Casablanca" },
  "Europe/Dublin": { offset: "UTC+1", name: "Dublin" },
  "Europe/Lisbon": { offset: "UTC+1", name: "Lisbon" },
  "Europe/London": { offset: "UTC+1", name: "London" },
  "Africa/Lagos": { offset: "UTC+1", name: "Lagos" },
  "Africa/Tunis": { offset: "UTC+1", name: "Tunis" },
  "Europe/Amsterdam": { offset: "UTC+2", name: "Amsterdam" },
  "Europe/Belgrade": { offset: "UTC+2", name: "Belgrade" },
  "Europe/Berlin": { offset: "UTC+2", name: "Berlin" },
  "Europe/Bratislava": { offset: "UTC+2", name: "Bratislava" },
  "Europe/Brussels": { offset: "UTC+2", name: "Brussels" },
  "Europe/Budapest": { offset: "UTC+2", name: "Budapest" },
  "Europe/Copenhagen": { offset: "UTC+2", name: "Copenhagen" },
  "Europe/Luxembourg": { offset: "UTC+2", name: "Luxembourg" },
  "Europe/Madrid": { offset: "UTC+2", name: "Madrid" },
  "Europe/Malta": { offset: "UTC+2", name: "Malta" },
  "Europe/Oslo": { offset: "UTC+2", name: "Oslo" },
  "Europe/Paris": { offset: "UTC+2", name: "Paris" },
  "Europe/Prague": { offset: "UTC+2", name: "Prague" },
  "Europe/Rome": { offset: "UTC+2", name: "Rome" },
  "Europe/Stockholm": { offset: "UTC+2", name: "Stockholm" },
  "Europe/Vienna": { offset: "UTC+2", name: "Vienna" },
  "Europe/Warsaw": { offset: "UTC+2", name: "Warsaw" },
  "Europe/Zurich": { offset: "UTC+2", name: "Zurich" },
  "Africa/Johannesburg": { offset: "UTC+2", name: "Johannesburg" },
  "Europe/Athens": { offset: "UTC+3", name: "Athens" },
  "Europe/Bucharest": { offset: "UTC+3", name: "Bucharest" },
  "Europe/Helsinki": { offset: "UTC+3", name: "Helsinki" },
  "Europe/Istanbul": { offset: "UTC+3", name: "Istanbul" },
  "Europe/Moscow": { offset: "UTC+3", name: "Moscow" },
  "Europe/Riga": { offset: "UTC+3", name: "Riga" },
  "Europe/Tallinn": { offset: "UTC+3", name: "Tallinn" },
  "Europe/Vilnius": { offset: "UTC+3", name: "Vilnius" },
  "Asia/Jerusalem": { offset: "UTC+3", name: "Jerusalem" },
  "Asia/Nicosia": { offset: "UTC+3", name: "Nicosia" },
  "Africa/Cairo": { offset: "UTC+3", name: "Cairo" },
  "Africa/Nairobi": { offset: "UTC+3", name: "Nairobi" },
  "Asia/Bahrain": { offset: "UTC+3", name: "Bahrain" },
  "Asia/Kuwait": { offset: "UTC+3", name: "Kuwait" },
  "Asia/Qatar": { offset: "UTC+3", name: "Qatar" },
  "Asia/Riyadh": { offset: "UTC+3", name: "Riyadh" },
  "Asia/Tehran": { offset: "UTC+3:30", name: "Tehran" },
  "Asia/Dubai": { offset: "UTC+4", name: "Dubai" },
  "Asia/Muscat": { offset: "UTC+4", name: "Muscat" },
  "Asia/Ashkhabad": { offset: "UTC+5", name: "Ashgabat" },
  "Asia/Karachi": { offset: "UTC+5", name: "Karachi" },
  "Asia/Colombo": { offset: "UTC+5:30", name: "Colombo" },
  "Asia/Kolkata": { offset: "UTC+5:30", name: "Kolkata" },
  "Asia/Kathmandu": { offset: "UTC+5:45", name: "Kathmandu" },
  "Asia/Almaty": { offset: "UTC+6", name: "Almaty" },
  "Asia/Dhaka": { offset: "UTC+6", name: "Dhaka" },
  "Asia/Yangon": { offset: "UTC+6:30", name: "Yangon" },
  "Asia/Bangkok": { offset: "UTC+7", name: "Bangkok" },
  "Asia/Ho_Chi_Minh": { offset: "UTC+7", name: "Ho Chi Minh" },
  "Asia/Jakarta": { offset: "UTC+7", name: "Jakarta" },
  "Asia/Chongqing": { offset: "UTC+8", name: "Chongqing" },
  "Asia/Hong_Kong": { offset: "UTC+8", name: "Hong Kong" },
  "Asia/Manila": { offset: "UTC+8", name: "Manila" },
  "Australia/Perth": { offset: "UTC+8", name: "Perth" },
  "Asia/Shanghai": { offset: "UTC+8", name: "Shanghai" },
  "Asia/Singapore": { offset: "UTC+8", name: "Singapore" },
  "Asia/Taipei": { offset: "UTC+8", name: "Taipei" },
  "Asia/Seoul": { offset: "UTC+9", name: "Seoul" },
  "Asia/Tokyo": { offset: "UTC+9", name: "Tokyo" },
  "Australia/Adelaide": { offset: "UTC+9:30", name: "Adelaide" },
  "Australia/Brisbane": { offset: "UTC+10", name: "Brisbane" },
  "Australia/Sydney": { offset: "UTC+10", name: "Sydney" },
  "Pacific/Norfolk": { offset: "UTC+11", name: "Norfolk Island" },
  "Pacific/Auckland": { offset: "UTC+12", name: "New Zealand" },
  "Pacific/Chatham": { offset: "UTC+12:45", name: "Chatham Islands" },
  "Pacific/Fakaofo": { offset: "UTC+13", name: "Tokelau" },
}

const COMMON_TIMEZONES: { value: TimezoneId; label: string }[] = Object.entries(
  timezoneMapping
).map(([key, value]) => ({ value: key as TimezoneId, label: `(${value.offset}) ${value.name}` }))

const FooterBar = () => {
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const { timeZone, setTimeZone } = useDateFormatter()

  const currentTimezone = (() => {
    const tz = timezoneMapping[timeZone as TimezoneId]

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
      </div>

      <div className="flex items-center gap-2">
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
              onValueChange={setTimeZone}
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
