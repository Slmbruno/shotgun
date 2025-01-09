"use client"

import React from "react"
import { Wallet as WalletIcon } from "lucide-react"

import { Button } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { Wallet } from "~/stores/useAccountStore"
import { formatAddress } from "~/utils/format"
import ConfirmationDialog from "./ConfirmationDialog"
import EditWalletDialog from "./EditWalletDialog"
import WalletSettingsDialog from "./WalletSettingsDialog"

type Props = {
  wallet: Wallet
}

const WalletRow = ({ wallet }: Props) => {
  console.log(wallet)
  return (
    <div className="flex justify-between gap-12 rounded-xl border border-border-secondary p-4">
      <div className="flex flex-1 items-center gap-3">
        <WalletIcon />
        <p>{wallet.name ?? formatAddress(wallet.apiKey)}</p>

        <EditWalletDialog wallet={wallet} />
      </div>

      <div className="flex-[2]">
        <p className="text-text-secondary">API Key</p>
        <div className="flex items-center gap-1">
          <p>{formatAddress(wallet.apiKey)}</p>
          <CopyButton text={wallet.apiKey} />
        </div>
      </div>

      <div className="flex flex-1 gap-4">
        <Button variant="outline">Fund</Button>
        <Button variant="outline">Withdraw</Button>
      </div>

      <div className="flex gap-2">
        <ConfirmationDialog apiKey={wallet.apiKey} />
        <WalletSettingsDialog />
      </div>
    </div>
  )
}

export default WalletRow
