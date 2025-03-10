import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { Download, Settings, Wallet as WalletIcon } from "lucide-react"

import Identicon from "~/components/Identicon"
import { Button, Input, Separator, Switch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import InlineEditableText from "~/components/ui/InlineEditableText"
import { Sheet, SheetContent, SheetTrigger } from "~/components/ui/Sheet"

import { Wallet } from "@shotgun/types/account"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  wallet: Wallet
  title?: boolean
}

const WalletSettingsSheet = ({ wallet, title = false }: Props) => {
  const { updateWallet } = useAccountStore((s) => s.actions)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size={title ? "default" : "icon"} variant="outline" className="gap-2">
          <Settings size={16} /> {title && "Wallet Settings"}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col lg:w-3/4">
        <DialogHeader className="border-none">
          <DialogTitle>Wallet Settings</DialogTitle>
        </DialogHeader>

        <div className="flex-1 px-6">
          <div className="mb-12 flex items-center gap-2">
            <Identicon string={wallet.address} />
            <div>
              <InlineEditableText
                text={
                  wallet.name && wallet.name !== "" ? wallet.name : formatAddress(wallet.address)
                }
                onUpdate={(name) => updateWallet({ ...wallet, name })}
              />

              <div className="flex items-center gap-2">
                <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
                <CopyButton text={wallet.address} size={12} />
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <p className="text-xl font-semibold">Notifications</p>
            <Switch defaultChecked />
          </div>

          <Separator className="my-6" />

          <section className="flex flex-col">
            <div className="mb-7">
              <h2 className="text-xl font-semibold">Wallet Details</h2>
              <p className="text-muted-foreground">
                Update your password to keep your account secure.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="whitespace-nowrap font-semibold">Wallet Type</p>
                  <p className="text-muted-foreground">Custodial</p>
                </div>

                <button className="flex items-center gap-2">
                  <WalletIcon className="size-4" /> {formatAddress(wallet.address)}
                </button>
              </div>

              {wallet.custodial ? (
                <>
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <p className="whitespace-nowrap font-semibold">Authentication Method</p>
                      <p className="text-muted-foreground">Biometric</p>
                    </div>
                    <Input value={1} sufix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="whitespace-nowrap font-semibold">
                      Max trade size per transaction
                    </p>
                    <Input value={1} sufix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="whitespace-nowrap font-semibold">Total allowed trading amount</p>
                    <Input value={10} sufix="SOL" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="whitespace-nowrap font-semibold">Trade Frequency</p>
                    <Input value={5} sufix="tx/h" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="whitespace-nowrap font-semibold">
                      Execution Period without approval
                    </p>
                    <Input value={12} sufix="h" className="w-28" />
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="whitespace-nowrap font-semibold">Whitelisted DEXs</p>

                    <div className="flex items-center gap-1">
                      <Button variant="outline">All</Button>
                      <Button variant="outline">Jupiter</Button>
                      <Button variant="outline">Raydium</Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <p className="whitespace-nowrap font-semibold">Export Private Keys</p>

                  <button className="flex items-center gap-2">
                    <Download className="size-4" /> Export
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        <DialogFooter className="border-none">
          <div className="flex items-center gap-4">
            <DialogClose asChild>
              <Button className="w-full" variant="outline">
                Cancel
              </Button>
            </DialogClose>

            <DialogClose asChild>
              <Button className="w-full">Save</Button>
            </DialogClose>
          </div>
        </DialogFooter>
      </SheetContent>
    </Sheet>
  )
}

export default WalletSettingsSheet
