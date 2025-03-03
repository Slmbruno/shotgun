import React, { useMemo } from "react"
import { useParams } from "next/navigation"
import { Share2 } from "lucide-react"

import useMyWalletParams from "../_hooks"
import { useTierStatsQuery } from "@shotgun/hooks/perps"
import usePerpTraderParams from "~/app/(traders)/perps/[address]/_hooks/usePerpTraderParams"

import DepositDialog from "~/app/(account)/_components/DepositDialog"
import WithdrawDialog from "~/app/(account)/_components/WithdrawDialog"
import WalletSettingsSheet from "~/app/(account)/settings/_components/WalletSettingsSheet"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Button, Image, TabSwitch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"

const MyWalletHeader = () => {
  const [tab, setTab] = useMyWalletParams()

  const [{ protocol, tier }, setParams] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const wallets = useAccountStore((s) => s.wallets)
  const myWallet = useMemo(() => wallets.find((w) => w.address === address), [address, wallets])

  const aggregatedTierStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  return (
    <div className="mb-5 flex items-center justify-between gap-20">
      <div>
        <div className="flex items-center gap-3 truncate">
          <div className="flex items-center gap-2 p-2">
            <Identicon string={address} size={32} />

            <div className="flex flex-col truncate">
              <p className="truncate">{formatAddress(address)}</p>
              <div className="flex items-center gap-1">
                <p className="text-xs text-[#A1A1AA]">{formatAddress(address)}</p>
                <CopyButton text={address} size={12} />
              </div>
            </div>
          </div>

          <FeatureEnabled featureFlag="QA_TESTING">
            <div className="mr-5">
              <p className="font-semibold">102 SOL</p>
              <p className="text-muted-foreground">Wallet Balance · Solana</p>
            </div>

            <div className="flex gap-4">
              <DepositDialog />
              {myWallet && <WithdrawDialog wallet={myWallet} />}
            </div>
          </FeatureEnabled>

          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
            <SelectTrigger className="lg:w-24">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <TabSwitch
            role="perps-spot-switch"
            activeTab={tab}
            onChange={setTab}
            tabs={[
              { value: "Perps", label: "Perps" },
              { value: "Spot", label: "Spot" },
            ]}
          />

          {tab === "Perps" && (
            <div className="relative flex items-center">
              {availableProtocols.map((entry, index) => (
                <button
                  key={index}
                  className="size-6 cursor-pointer disabled:pointer-events-none"
                  name="size-6 cursor-pointer disabled:pointer-events-none"
                  disabled={availableProtocols.length === 1}
                  onClick={() => setParams({ protocol: protocol !== entry ? entry : null })}
                >
                  <Image
                    key={index}
                    alt="icon"
                    width={28}
                    height={28}
                    src={PROTOCOLS[entry].image}
                    className={cn(
                      "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
                      protocol === entry ? "border-primary" : "border-border",
                      { "-ml-2": index > 0 }
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {myWallet && <WalletSettingsSheet wallet={myWallet} title />}

        <Button variant="outline" className="gap-2">
          <Share2 className="size-4" /> Share
        </Button>

        <FeatureEnabled featureFlag="QA_TESTING">
          <CopyTradeSheet>
            <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
              {myWallet ? "Create Copy Trade" : "COPY TRADER"}
            </button>
          </CopyTradeSheet>
        </FeatureEnabled>
      </div>
    </div>
  )
}

export default MyWalletHeader
