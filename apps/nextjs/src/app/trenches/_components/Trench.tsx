"use client"

import React from "react"
import { Settings2 } from "lucide-react"

import WebsocketStatusButton from "~/app/trade/spot/_components/WebsocketStatusButton"
import TradeBar from "~/app/trending/_components/TradeBar"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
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
  trenchType: CurveStatus
  isPaused: boolean
}) => {
  return (
    <div className="bg-card flex items-center justify-between border-b py-3 pr-2 pl-4">
      <div className="flex items-center gap-2">
        <h1 className="text-base font-medium">{title}</h1>

        <WebsocketStatusButton isPaused={isPaused} />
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
  trenchType: CurveStatus
}

const Trench = ({ title, data, pageKey, trenchType }: Props) => {
  const { pause, resume, isPaused, isLoading } = useWebsocketClient()

  return (
    <div className="relative w-full overflow-hidden rounded-md border">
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
