"use client"

import React from "react"
import { useRouter } from "next/navigation"

import DepositDialog from "../../_components/DepositDialog"
import WithdrawDialog from "../../_components/WithdrawDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { RadioGroupItem } from "~/components/ui/RadioGroup"

import { Wallet } from "@shotgun/types/account"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import WalletSettingsSheet from "./WalletSettingsSheet"

type Props = {
  wallet: Wallet
}

const WalletRow = ({ wallet }: Props) => {
  const router = useRouter()
  const isDesktop = useIsDesktop()

  const mainWallet = useAccountStore((s) => s.wallet)
  const { updateWallet, updateMainWallet } = useAccountStore((s) => s.actions)

  if (isDesktop) {
    return (
      <div
        className={cn(
          "flex flex-1 cursor-pointer items-center gap-6 rounded-xl border-2 bg-white/[0.02] p-4",
          wallet.address === mainWallet?.address
            ? "border-primary bg-primary/[0.04]"
            : "border-border"
        )}
      >
        <RadioGroupItem
          value={wallet.address}
          id={wallet.address}
          onClick={() => updateMainWallet(wallet)}
        />

        <div className="flex flex-1 items-center gap-3">
          <div onClick={() => router.push(`/my-wallet/${wallet.address}`)}>
            <div className="flex items-center gap-2">
              <Identicon string={wallet.address} size={40} />

              <div onClick={(e) => e.stopPropagation()}>
                <InlineEditableText
                  text={
                    wallet.name && wallet.name !== "" ? wallet.name : formatAddress(wallet.address)
                  }
                  className="text-xl font-semibold"
                  onUpdate={(name) => updateWallet({ ...wallet, name })}
                />

                <div className="flex items-center gap-2">
                  <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
                  <CopyButton text={wallet.address} size={12} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <p className="text-xl font-semibold">{wallet.balance} SOL</p>
          <p className="text-muted-foreground">$123.23</p>
        </div>

        <Badge variant="outline" className="border-muted-foreground! text-muted-foreground">
          {wallet.custodial ? "Custodial" : "Non-Custodial"}
        </Badge>

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex flex-1 items-center justify-end gap-4">
            <DepositDialog title="Deposit" variant address={wallet.address} />
            <WithdrawDialog wallet={wallet} />
            <WalletSettingsSheet wallet={wallet} />
          </div>
        </FeatureEnabled>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex flex-1 cursor-pointer gap-3 rounded-xl border p-4 shadow-[3px_6px_8px_12px_rgba(0,0,0,0.05)] backdrop-blur-[20px] hover:bg-white/[0.02]",
        wallet.address === mainWallet?.address ? "border-white" : "border-border-secondary"
      )}
    >
      <RadioGroupItem
        value={wallet.address}
        id={wallet.address}
        onClick={() => updateMainWallet(wallet)}
      />

      <div className="w-full">
        <div className="flex justify-between">
          <div onClick={() => router.push(`/my-wallet/${wallet.address}`)}>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Identicon string={wallet.address} size={16} />

              <InlineEditableText
                text={
                  wallet.name && wallet.name !== "" ? wallet.name : formatAddress(wallet.address)
                }
                onUpdate={(name) => updateWallet({ ...wallet, name })}
              />
            </div>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
              <CopyButton text={wallet.address} size={12} />
            </div>
          </div>

          <Badge
            variant="outline"
            className="border-muted-foreground text-muted-foreground size-fit"
          >
            {wallet.custodial ? "Custodial" : "Non-Custodial"}
          </Badge>
        </div>

        <div className="mt-3 flex justify-between">
          <p className="text-muted-foreground">Balance:</p>

          <div className="flex items-center gap-1">
            <p className="text-muted-foreground text-xs">($123.23)</p>
            <p className="font-semibold">{wallet.balance} SOL</p>
          </div>
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="mt-4 flex flex-1 items-center gap-2">
            <DepositDialog title="Deposit" variant address={wallet.address} />
            <WithdrawDialog wallet={wallet} />
            <WalletSettingsSheet wallet={wallet} />
          </div>
        </FeatureEnabled>
      </div>
    </div>
  )
}

export default WalletRow
