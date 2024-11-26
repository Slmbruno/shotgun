"use client"

import React, { useState } from "react"
import { Edit, Wallet as WalletIcon } from "lucide-react"

import { Input } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import useAccountStore, { Wallet } from "~/stores/useAccountStore"
import { formatAddress } from "~/utils/format"
import ConfirmationDialog from "./ConfirmationDialog"
import WalletSettingsDialog from "./WalletSettingsDialog"

type Props = {
  wallet: Wallet
}
const WalletRow = ({ wallet }: Props) => {
  const [inputValue, setInputValue] = useState("")
  const [isDisabled, setIsDisabled] = useState(true)

  const { updateWallet } = useAccountStore((s) => s.actions)

  const onSubmit = () => {
    updateWallet({ ...wallet, name: inputValue })
  }

  return (
    <div className="flex justify-between rounded-xl border border-border-secondary p-4">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3">
          <WalletIcon />
          <form onSubmit={onSubmit}>
            <Input
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isDisabled}
              placeholder={wallet.name ?? formatAddress(wallet.apiKey)}
            />
          </form>

          <button onClick={() => setIsDisabled(false)}>
            <Edit size={12} />
          </button>
        </div>

        <div>
          <p className="text-text-secondary">API Key</p>
          <div className="flex items-center gap-1">
            <p>{formatAddress(wallet.apiKey)}</p>
            <CopyButton text={wallet.apiKey} />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <ConfirmationDialog apiKey={wallet.apiKey} />
        <WalletSettingsDialog />
      </div>
    </div>
  )
}

export default WalletRow
