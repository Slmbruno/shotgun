"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Check, Wallet as WalletIcon } from "lucide-react"
import { Wallet } from "node_modules/@shotgun/zustand/src/useAccountStore"

import DepositDialog from "../../_components/DepositDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button, Checkbox } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import ConfirmationDialog from "./ConfirmationDialog"
import EditWalletDialog from "./EditWalletDialog"
import WalletSettingsSheet from "./WalletSettingsSheet"

type Props = {
  wallet: Wallet
}

const WalletRow = ({ wallet }: Props) => {
  const router = useRouter()

  const mainWallet = useAccountStore((s) => s.wallet)

  return (
    <div className="flex items-center gap-4">
      <div className="grid size-14 place-content-center">
        {mainWallet?.address === wallet.address ? (
          <Check className="stroke-green-300" />
        ) : (
          <Checkbox />
        )}
      </div>

      <div className="flex flex-1 cursor-pointer items-center justify-between gap-12 rounded-xl border border-border-secondary p-4 hover:bg-white/[0.02]">
        <div className="flex flex-1 items-center gap-3">
          <button onClick={() => router.push(`/my-wallet/${wallet.address}`)}>
            <div className="flex items-center gap-2">
              <WalletIcon />
              <p>{wallet.name}</p>
              <EditWalletDialog wallet={wallet} />
            </div>

            <p className="mt-1 text-text-secondary">{formatAddress(wallet.address)}</p>
          </button>
        </div>

        <div>
          <p>$123.23</p>
          <p className="text-text-secondary">0.73 SOL</p>
        </div>

        <div className="flex-[2]">
          <p className="text-text-secondary">Export Private Key</p>
          <div className="flex items-center gap-1">
            <p>***********</p>
            <CopyButton text={wallet.apiKey} />
          </div>
        </div>

        <FeatureEnabled featureFlag="QA_TESTING">
          <div className="flex flex-1 gap-4">
            <DepositDialog title="Add Funds" variant />
            <Button variant="outline">Withdraw</Button>
          </div>
        </FeatureEnabled>

        <div className="flex gap-2">
          <ConfirmationDialog apiKey={wallet.apiKey} />
          <WalletSettingsSheet />
        </div>
      </div>
    </div>
  )
}

export default WalletRow
