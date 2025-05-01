import { useState } from "react"
import { AlertTriangle, Download } from "lucide-react"

import { useExportWalletMnemonicQuery } from "@shotgun/hooks/execution"

import { Button } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { Wallet } from "@shotgun/types/account"

import { apiBaseUrl } from "~/constants"

type Props = {
  wallet: Wallet
}

const WalletMnemonicDialog = ({ wallet }: Props) => {
  const [confirmMnemonic, setConfirmMnemonic] = useState(false)

  const { data } = useExportWalletMnemonicQuery(
    apiBaseUrl,
    { wallet_id: wallet.id },
    { enabled: confirmMnemonic }
  )

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Download className="size-4" /> Export
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Wallet</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          {confirmMnemonic ? (
            <div>
              <p className="text-muted-foreground mb-2">
                Your Private Key provides{" "}
                <span className="text-foreground font-semibold">
                  full access to your wallet and funds.
                </span>
              </p>
              <p className="mb-4">
                <span className="text-foreground font-semibold">
                  Do not share this with anyone.{" "}
                </span>
                Shotgun Support will not request this
              </p>

              {data && <CopyButton text={data.detail} />}
            </div>
          ) : (
            <>
              <div className="bg-alert/10 flex gap-2 rounded-md p-2">
                <AlertTriangle className="stroke-alert shrink-0" />
                <p>
                  Warning: Never disclose this key. Anyone with your private keys can steal any
                  assets held in your account.
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setConfirmMnemonic(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setConfirmMnemonic(true)}>Confirm</Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default WalletMnemonicDialog
