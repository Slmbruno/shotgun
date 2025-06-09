"use client"

import React from "react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import { FeatureEnabled } from "~/components/FeatureEnabled"

import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import AddWalletDialog from "./AddWalletDialog"
import ImportWalletDialog from "./ImportWalletDialog"
import WalletRow from "./WalletRow"

const ManageWallets = () => {
  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const activeWallets = useAccountStore((s) => s.activeWallets)

  return (
    <div className="flex flex-col gap-6 lg:gap-0">
      <div className="flex flex-col justify-between py-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <h2 className="font-semibold lg:text-xl">Wallet Management</h2>
          <p className="text-muted-foreground">
            You can add components to your app by upgrading to the next plan.{" "}
          </p>
        </div>

        <FeatureEnabled featureFlag="DEV_ENV">
          <ImportWalletDialog />
        </FeatureEnabled>

        <AddWalletDialog />
      </div>

      <div className="mt-6 flex flex-col gap-2" defaultValue={activeWallets[0]}>
        {wallets?.map((wallet) => <WalletRow key={wallet.id} wallet={wallet} />)}
      </div>
    </div>
  )
}

export default ManageWallets
