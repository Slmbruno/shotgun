"use client"

import React, { useState } from "react"
import Image from "next/image"
import { useAbly, useConnectionStateListener } from "ably/react"
import { Settings2 } from "lucide-react"

import { useSettingsStore } from "@shotgun/zustand"

import { Separator } from "./ui"
import { Badge } from "./ui/Badge"
import WalletsDropdown from "./WalletsDropdown"

function getPresetLabel(preset: string) {
  return preset.replace("P", "Preset ")
}

const FooterBar = () => {
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const ably = useAbly()

  const [connectionState, setConnectionState] = useState(ably.connection.state)

  useConnectionStateListener((stateChange) => {
    setConnectionState(stateChange.current)
  })

  return (
    <div className="bg-background fixed right-0 bottom-0 left-0 flex h-[var(--spacing-footer)] items-center justify-between border-t px-6 py-1.5">
      <div className="flex items-center gap-2">
        <div className="bg-foreground/10 text-primary flex items-center gap-1 rounded px-2 py-1 text-xs font-medium">
          <Settings2 size={12} /> {getPresetLabel(activePreset)}
        </div>

        <WalletsDropdown size="sm" />
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="positive" className="gap-1">
          <div className="bg-primary/40 animate relative flex size-3 items-center gap-1 rounded-full">
            <div className="text-primary bg-primary absolute-center size-2 animate-ping rounded-full" />
          </div>
          <p>Status: {connectionState}!</p>
        </Badge>

        <Separator orientation="vertical" className="h-3" />

        <a
          className="flex items-center gap-1"
          href="https://x.com/shotgundotfun"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image src="/X.svg" alt="X" width={12} height={12} />
        </a>
      </div>
    </div>
  )
}

export default FooterBar
