"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Wallet as WalletIcon } from "lucide-react"

import DepositDialog from "../../_components/DepositDialog"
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
  const router = useRouter()

  return (
    <div
      className="flex cursor-pointer justify-between gap-12 rounded-xl border border-border-secondary p-4 hover:bg-white/[0.02]"
      onClick={() => router.push(`/my-wallet/${wallet.address}`)}
    >
      <div className="flex flex-1 items-center gap-3">
        <WalletIcon />
        <p>{wallet.name ? wallet.name : formatAddress(wallet.address)}</p>

        <EditWalletDialog wallet={wallet} />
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

      <div className="flex flex-1 gap-4" onClick={(e) => e.stopPropagation()}>
        <DepositDialog title="Add Funds" variant />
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
