import { AddWalletDialog, WalletsTable } from "./_components"
import ImportWalletDialog from "./_components/ImportWalletDialog"

const WalletManagementPage = () => {
  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col gap-4 p-2 lg:p-6">
      <div className="flex flex-col justify-between lg:flex-row lg:items-center">
        <h2 className="mb-3 text-2xl font-semibold">Wallet Management</h2>

        <div className="flex items-center gap-2">
          <ImportWalletDialog />

          <AddWalletDialog />
        </div>
      </div>

      <WalletsTable />
    </div>
  )
}

export default WalletManagementPage
