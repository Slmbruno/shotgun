"use client"

import React, { useState } from "react"
import { Import, Plus } from "lucide-react"

import WalletConnectDialog from "./_components/WalletConnectDialog"
import WalletRow from "./_components/WalletRow"

import { allProtocols, PROTOCOLS } from "@shotgun/constants/protocols"
import { useAccountStore } from "@shotgun/zustand"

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

      <div className="ml-8 mt-8 flex items-center gap-4">
        {wallets.length > 0 && (
          <button
            onClick={() => setShowConnectOptions(true)}
            className="flex items-center gap-1 rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10"
          >
            Create Wallet <Plus size={16} />
          </button>
        )}
        or
        <button
          onClick={() => setShowConnectOptions(true)}
          className="flex items-center gap-1 rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10"
        >
          Import Wallet <Import size={16} />
        </button>
      </div>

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
