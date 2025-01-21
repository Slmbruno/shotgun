"use client"

import React, { useState } from "react"
import { Plus } from "lucide-react"

import WalletConnectDialog from "./_components/WalletConnectDialog"
import WalletRow from "./_components/WalletRow"

import { allProtocols, PROTOCOLS } from "~/constants/protocols"
import { useAccountStore } from "~/stores"

const protocols = allProtocols.filter((protocol) => PROTOCOLS[protocol].wallet)

const ManageWallets = () => {
  const [showConnectOptions, setShowConnectOptions] = useState(false)

  const wallets = useAccountStore((s) => s.wallets)

  return (
    <div>
      <section>
        <div className="mb-12 flex w-full items-center justify-between">
          <h2 className="text-xl">My wallets</h2>
        </div>

        <div className="flex flex-col gap-2">
          {wallets.map((wallet) => (
            <WalletRow wallet={wallet} key={wallet.apiKey} />
          ))}
        </div>
      </section>

      {wallets.length > 0 && (
        <button
          onClick={() => setShowConnectOptions(true)}
          className="mt-4 flex items-center gap-1 p-3"
        >
          Add Wallet <Plus />
        </button>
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
    </div>
  )
}

export default ManageWallets
