"use client"

import React, { useState } from "react"
import { Import, Plus } from "lucide-react"

import { Button } from "~/components/ui"
import { RadioGroup } from "~/components/ui/RadioGroup"

import { allProtocols, PROTOCOLS } from "@shotgun/constants/protocols"
import { useAccountStore } from "@shotgun/zustand"

import WalletConnectDialog from "./WalletConnectDialog"
import WalletRow from "./WalletRow"

const protocols = allProtocols.filter((protocol) => PROTOCOLS[protocol].wallet)

const ManageWallets = () => {
  const [showConnectOptions, setShowConnectOptions] = useState(false)

  const wallets = useAccountStore((s) => s.wallets)
  const mainWallet = useAccountStore((s) => s.wallet)

  return (
    <section className="flex flex-col">
      <div className="flex items-center justify-between">
        <div className="mb-7">
          <h2 className="text-xl font-semibold">Wallet Management</h2>
          <p className="text-muted-foreground">
            You can add components to your app by upgrading to the next plan.{" "}
          </p>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" className="gap-2" onClick={() => setShowConnectOptions(true)}>
            <Plus size={16} /> Create Wallet
          </Button>

          <Button variant="outline" className="gap-2" onClick={() => setShowConnectOptions(true)}>
            <Import size={16} /> Import Wallet
          </Button>
        </div>
      </div>

      {mainWallet && (
        <RadioGroup className="flex flex-col gap-2" defaultValue={mainWallet.address}>
          {wallets.map((wallet) => (
            <WalletRow key={wallet.apiKey} wallet={wallet} />
          ))}
        </RadioGroup>
      )}

      {(wallets.length === 0 || showConnectOptions) && (
        <section className="rounded-3xl p-8">
          {wallets.length === 0 && (
            <h2 className="mb-12 text-center text-xl">Connect your first wallet API</h2>
          )}
          <div className="flex flex-wrap justify-center gap-8">
            {protocols.map((protocol) => (
              <WalletConnectDialog key={protocol} protocol={PROTOCOLS[protocol]} />
            ))}
          </div>
        </section>
      )}
    </section>
  )
}

export default ManageWallets
