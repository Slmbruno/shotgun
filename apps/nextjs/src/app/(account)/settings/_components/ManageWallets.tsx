"use client"

import React from "react"
import { Plus } from "lucide-react"

import { Button } from "~/components/ui"
import { RadioGroup } from "~/components/ui/RadioGroup"

import { useAccountStore } from "@shotgun/zustand"

import ImportWalletDialog from "./ImportWalletDialog"
import WalletRow from "./WalletRow"

function generateAddress() {
  const chars = "abcdef0123456789" // Hex-like characters
  let middle = ""

  // Generate 20 random characters (since "0x" and "tg" take up 4 characters)
  for (let i = 0; i < 20; i++) {
    middle += chars[Math.floor(Math.random() * chars.length)]
  }

  return `0x${middle}tg`
}

const ManageWallets = () => {
  const wallets = useAccountStore((s) => s.wallets)
  const mainWallet = useAccountStore((s) => s.wallet)
  const { addWallet } = useAccountStore((s) => s.actions)

  const createWallet = () => {
    addWallet(generateAddress(), generateAddress(), `My Wallet ${wallets.length}`)
  }

  return (
    <section className="flex flex-col gap-6 lg:gap-0">
      <div className="flex flex-col justify-between py-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <h2 className="font-semibold lg:text-xl">Wallet Management</h2>
          <p className="text-muted-foreground">
            You can add components to your app by upgrading to the next plan.{" "}
          </p>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" className="w-full gap-2" onClick={createWallet}>
            <Plus size={16} /> Create Wallet
          </Button>

          <ImportWalletDialog />
        </div>
      </div>

      {wallets.length > 0 && (
        <RadioGroup className="mt-6 flex flex-col gap-2" defaultValue={mainWallet?.address}>
          {wallets.map((wallet) => (
            <WalletRow key={wallet.apiKey} wallet={wallet} />
          ))}
        </RadioGroup>
      )}
    </section>
  )
}

export default ManageWallets
