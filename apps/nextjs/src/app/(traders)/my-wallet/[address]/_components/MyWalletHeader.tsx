import React, { useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { ChevronUp, EllipsisVertical, Share2 } from "lucide-react"

import useMyWalletParams from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"
import usePerpTraderParams from "~/app/(traders)/perps/[address]/_hooks/usePerpTraderParams"

import DepositDialog from "~/app/(account)/_components/DepositDialog"
import WithdrawDialog from "~/app/(account)/_components/WithdrawDialog"
import WalletSettingsSheet from "~/app/(account)/settings/_components/WalletSettingsSheet"
import ProtocolToggle from "~/app/(traders)/favorites/_components/ProtocolToggle"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Button, TabSwitch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const MyWalletHeader = () => {
  const [tab, setTab] = useMyWalletParams()
  const [{ tier }, setParams] = usePerpTraderParams()

  const [showAdvancedView, setShowAdvancedView] = useState(false)

  const isDesktop = useIsDesktop()

  const { address } = useParams<{ address: string }>()
  const { formatCurrency } = useCurrencyFormatter()
  const wallets = useAccountStore((s) => s.wallets)
  const myWallet = useMemo(() => wallets.find((w) => w.address === address), [address, wallets])

  if (isDesktop)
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

              {myWallet && (
                <div className="flex gap-4">
                  <DepositDialog address={myWallet.address} />
                  <WithdrawDialog wallet={myWallet} />
                </div>
              )}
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
            {/* //TODO: remove this once we have a way to get the available protocols */}
            {tab === "Perps" && <ProtocolToggle availableProtocols={[ProtocolKeys.KWENTA]} />}{" "}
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

  return (
    <div>
      <div className="flex justify-between p-4">
        <div className="flex items-center gap-2">
          <Identicon string={address} size={32} />

          <div className="flex flex-col truncate">
            <p className="truncate">{formatAddress(address)}</p>
            <div className="flex items-center gap-1">
              <p className="text-xs text-[#d4d4db]">{formatAddress(address)}</p>
              <CopyButton text={address} size={12} />
            </div>
          </div>

          <Button variant="ghost" size="icon">
            <EllipsisVertical className="stroke-muted-foreground" />
          </Button>
        </div>

        <div className="flex items-center gap-4">
          {/* TODO: remove this once we have a way to get the available protocols */}
          {tab === "Perps" && <ProtocolToggle availableProtocols={[ProtocolKeys.KWENTA]} />}
          {myWallet && <WalletSettingsSheet wallet={myWallet} />}
          <FeatureEnabled featureFlag="QA_TESTING">
            <CopyTradeSheet>
              <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
                {myWallet ? "Create" : "Copy"}
              </button>
            </CopyTradeSheet>
          </FeatureEnabled>
        </div>
      </div>

      <FeatureEnabled featureFlag="QA_TESTING">
        <div className="py-1s flex justify-between px-4">
          <p className="text-muted-foreground">Wallet Balance</p>
          <div className="flex gap-1">
            <p className="text-muted-foreground">({formatCurrency(23000)})</p>
            <p className="font-semibold">102 SOL</p>

            <button onClick={() => setShowAdvancedView(!showAdvancedView)}>
              <ChevronUp size={16} className="stroke-muted-foreground" />
            </button>
          </div>
        </div>
      </FeatureEnabled>

      {showAdvancedView && (
        <div className="flex justify-between gap-4 p-3">
          {myWallet && (
            <>
              <DepositDialog address={myWallet.address} />
              <WithdrawDialog wallet={myWallet} />
            </>
          )}
        </div>
      )}

      <div className="p-3">
        <TabSwitch
          role="perps-spot-switch"
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { value: "Perps", label: "Perps" },
            { value: "Spot", label: "Spot" },
          ]}
        />
      </div>
    </div>
  )
}

export default MyWalletHeader
