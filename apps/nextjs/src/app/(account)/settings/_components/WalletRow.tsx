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

import WalletSettingsSheet from "./WalletSettingsSheet"

type Props = {
  wallet: Wallet
}

const WalletRow = ({ wallet }: Props) => {
  const router = useRouter()

  const mainWallet = useAccountStore((s) => s.wallet)
  const { updateWallet } = useAccountStore((s) => s.actions)

  return (
    <div
      className={cn(
        "flex flex-1 cursor-pointer items-center justify-between gap-12 rounded-xl border p-4 hover:bg-white/[0.02]",
        wallet.address === mainWallet?.address ? "border-white" : "border-border-secondary"
      )}
    >
      <RadioGroupItem value={wallet.address} id={wallet.address} />

      <div className="flex items-center gap-3">
        <button onClick={() => router.push(`/my-wallet/${wallet.address}`)}>
          <div className="flex items-center gap-2">
            <Identicon string={wallet.address} size={40} />

            <div onClick={(e) => e.stopPropagation()}>
              <InlineEditableText
                text={
                  wallet.name && wallet.name !== "" ? wallet.name : formatAddress(wallet.address)
                }
                onUpdate={(name) => updateWallet({ ...wallet, name })}
              />

              <div className="flex items-center gap-2">
                <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
                <CopyButton text={wallet.address} />
              </div>
            </div>
          </div>
        </button>
      </div>

      <div>
        <p className="text-muted-foreground">Balance</p>
        <p className="text-xl font-semibold">0.73 SOL</p>
        <p className="text-muted-foreground">$123.23</p>
      </div>

      <Badge variant="outline">Custodial</Badge>

      <FeatureEnabled featureFlag="QA_TESTING">
        <div className="flex flex-1 items-center justify-end gap-4">
          <DepositDialog title="Deposit" variant />
          <WithdrawDialog />
          {/* <ConfirmationDialog apiKey={wallet.apiKey} /> */}
          <WalletSettingsSheet wallet={wallet} />
        </div>
      </FeatureEnabled>
    </div>
  )
}

export default WalletRow
