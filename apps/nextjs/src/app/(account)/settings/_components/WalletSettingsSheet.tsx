import React from "react"
import { Settings, Wallet as WalletIcon } from "lucide-react"

import ExportPrivateKeyDialog from "../../wallet-management/_components/ExportPrivateKeyDialog"
import Identicon from "~/components/Identicon"
import { Button, Separator } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { Wallet } from "@shotgun/types/account"
import { formatAddress } from "@shotgun/utils/format"

type Props = {
  wallet: Wallet
  title?: boolean
}

const WalletSettingsSheet = ({ wallet, title = false }: Props) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size={title ? "default" : "icon"} variant="outline" className="gap-2">
          <Settings size={16} /> {title && "Wallet Settings"}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col lg:w-3/4">
        <SheetHeader className="border-none">
          <SheetTitle>Wallet Settings</SheetTitle>
        </SheetHeader>

        <div className="flex-1 px-6">
          <div className="mb-12 flex items-center gap-2">
            <Identicon string={wallet.address} />
            <div>
              <p className="text-xl font-semibold">{wallet.wallet_name}</p>
              {/* <InlineEditableText
                text={
                  wallet.wallet_name && wallet.wallet_name !== ""
                    ? wallet.wallet_name
                    : formatAddress(wallet.address)
                }
                onUpdate={(name) => updateWallet({ ...wallet, wallet_name: name })}
              /> */}

              <div className="flex items-center gap-2">
                <p className="text-foreground-tertiary">{formatAddress(wallet.address)}</p>
                <CopyButton text={wallet.address} size={12} />
              </div>
            </div>
          </div>

          {/* <div className="flex justify-between">
            <p className="text-xl font-semibold">Notifications</p>
            <Switch defaultChecked />
          </div> */}

          <Separator className="my-6" />

          <section className="flex flex-col">
            <div className="mb-7">
              <h2 className="text-xl font-semibold">Wallet Details</h2>
              <p className="text-foreground-tertiary">
                Update your password to keep your account secure.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="font-semibold whitespace-nowrap">Wallet Type</p>
                  <Badge variant="outline">Non-Custodial</Badge>
                </div>

                <button className="flex items-center gap-2">
                  <WalletIcon className="size-4" /> {formatAddress(wallet.address)}
                </button>
              </div>

              {/* {wallet.custodial ? (
                <>
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="font-semibold whitespace-nowrap">Authentication Method</p>
                      <p className="text-foreground-tertiary">Biometric</p>
                    </div>
                    <Input value={1} suffix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">
                      Max trade size per transaction
                    </p>
                    <Input value={1} suffix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">Total allowed trading amount</p>
                    <Input value={10} suffix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">Trade Frequency</p>
                    <Input value={5} suffix="tx/h" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">
                      Execution Period without approval
                    </p>
                    <Input value={12} suffix="h" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="font-semibold whitespace-nowrap">Whitelisted DEXs</p>

                    <div className="flex items-center gap-1">
                      <Button variant="outline">All</Button>
                      <Button variant="outline">Jupiter</Button>
                      <Button variant="outline">Raydium</Button>
                    </div>
                  </div>
                </>
              ) : ( */}
              <div className="flex items-center justify-between">
                <p className="font-semibold whitespace-nowrap">Export Wallet</p>

                <ExportPrivateKeyDialog wallet={wallet} />
              </div>
              {/* )} */}
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default WalletSettingsSheet
