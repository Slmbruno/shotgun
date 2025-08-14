"use client"

import React, { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import bs58 from "bs58"
import { AlertTriangle, Eye, EyeOff, Import } from "lucide-react"
import { toast } from "sonner"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Loader from "~/components/Loader"
import { Button, Input } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Label } from "~/components/ui/Label"

import { Wallet } from "@shotgun/types/account"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const isPrivateKeyValid = (privateKey: string) => {
  let decoded: Uint8Array | null = null

  try {
    decoded = bs58.decode(privateKey)
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message)
    }
    return false
  }

  if (decoded.length === 32 || decoded.length === 64) return true

  return false
}

const ImportWalletDialog = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [privateKey, setPrivateKey] = useState("")
  const [walletName, setWalletName] = useState("")
  const [showPrivateKey, setShowPrivateKey] = useState(false)

  const authToken = useAccountStore((s) => s.authToken)
  const { setActiveWallet } = useAccountStore((s) => s.actions)
  const { spotWallets } = useWalletDataClient()
  const queryClient = useQueryClient()

  async function onSubmit() {
    if (!privateKey || !walletName) {
      toast.error("Please enter a private key and wallet name")
      return
    }

    if (!isPrivateKeyValid(privateKey)) {
      toast.error("Invalid private key")
      return
    }

    setIsLoading(true)

    try {
      const url = new URL(`${executionApiBaseUrl}/users/me/wallets/import-private-key`)

      url.searchParams.set("private_key", btoa(privateKey))
      url.searchParams.set("wallet_name", walletName)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      if (res.status === 200) {
        const data = (await res.json()) as Wallet
        setActiveWallet(data.address)
        toast.success("Wallet Imported")
        await queryClient.invalidateQueries({ queryKey: ["getUserWallets"] })
        setOpen(false)
      } else if (res.status === 409) {
        toast.error("This wallet already exists or is associated with another account")
      } else {
        toast.error("Error importing wallet")
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)

      toast.error("Error importing wallet. Please try again.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-fit gap-2">
          <Import size={16} /> Import Wallet
        </Button>
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Import Wallet</DialogTitle>
        </DialogHeader>

        <DialogBody className="space-y-4">
          <div className="flex flex-col gap-1">
            <Label className="text-foreground-tertiary">Wallet Name</Label>
            <Input
              placeholder={`Wallet ${(spotWallets?.length ?? 0) + 2}`}
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="text-foreground-tertiary">Private Key</Label>

            <Input
              type={showPrivateKey ? "text" : "password"}
              placeholder="Paste private key here"
              className="resize-none placeholder:opacity-60"
              value={privateKey}
              suffix={
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPrivateKey(!showPrivateKey)}
                >
                  {showPrivateKey ? <Eye /> : <EyeOff />}
                </Button>
              }
              onChange={(e) => setPrivateKey(e.target.value)}
            />
          </div>

          <Badge size="lg" variant="alert" className="gap-2">
            <AlertTriangle size={12} />
            <p className="text-xs">
              WARNING: Never share your private keys with anyone. Keep them secure and private.
            </p>
          </Badge>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-fit"
            disabled={!privateKey || !walletName || isLoading}
            onClick={onSubmit}
          >
            {isLoading ? <Loader size={16} /> : "Import"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ImportWalletDialog
