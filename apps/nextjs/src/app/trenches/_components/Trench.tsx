"use client"

import React from "react"
import { Pause, Settings2 } from "lucide-react"

import TradeBar from "~/app/trending/_components/TradeBar"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"

import { TrenchData, TrenchType } from "@shotgun/types/trenches"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useWebsocketClient from "../WebsocketClient"
import TokenRow from "./TokenRow"

const Header = ({
  title,
  pageKey,
  isPaused,
  trenchType,
}: {
  title: string
  pageKey: TPageKey
  trenchType: TrenchType
  isPaused: boolean
}) => {
  return (
    <div className="bg-card border-border flex items-center justify-between border-b py-3 pr-2 pl-4">
      <div className="flex items-center gap-2">
        <h1 className="text-base font-medium">{title}</h1>

        {isPaused ? (
          <Pause className="text-primary size-4" />
        ) : (
          <div className="bg-primary/40 animate- relative flex size-3 items-center gap-1 rounded-full">
            <div className="text-primary bg-primary absolute-center size-2 animate-ping rounded-full" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <TradeBar amountPresetKey={pageKey} trenchType={trenchType} />

        <FeatureEnabled featureFlag="DEV_ENV">
          <Button variant="ghost" size="icon">
            <Settings2 className="size-4" />
          </Button>
        </FeatureEnabled>
      </div>
    </div>
  )
}

Header.displayName = "Header"

type Props = {
  title: string
  data: TrenchData[]
  pageKey: TPageKey
  trenchType: TrenchType
}

const Trench = ({ title, data, pageKey, trenchType }: Props) => {
  const { pause, resume, isPaused, isLoading } = useWebsocketClient()

  return (
    <div className="border-border relative w-full overflow-hidden rounded-md border">
      <Header
        title={title}
        pageKey={pageKey}
        trenchType={trenchType}
        isPaused={isPaused === trenchType}
      />

      <div
        onMouseEnter={() => pause(trenchType)}
        onMouseLeave={resume}
        className="custom-scrollbar flex h-full flex-col overflow-y-scroll"
      >
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader contained />
          </div>
        ) : (
          data.map((token) => <TokenRow key={token.token_address} data={token} pageKey={pageKey} />)
        )}
      </div>
    </div>
  )
}

Trench.displayName = "Trench"

export default React.memo(Trench)
