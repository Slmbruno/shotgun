import { AddWalletDialog, WalletsTable } from "./_components"
import ImportWalletDialog from "./_components/ImportWalletDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"

const WalletManagementPage = () => {
  return (
    <div className="max-w-container mx-auto flex flex-col gap-8 p-6">
      <div className="flex flex-col justify-between lg:flex-row lg:items-center">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold">Wallet Management</h2>
          <p className="text-destructive text-base">
            You can add components to your app by upgrading to the next plan.{" "}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <FeatureEnabled featureFlag="DEV_ENV">
            <ImportWalletDialog />
          </FeatureEnabled>

          <AddWalletDialog />
        </div>
      </div>

      <WalletsTable />
    </div>
  )
}

export default WalletManagementPage
