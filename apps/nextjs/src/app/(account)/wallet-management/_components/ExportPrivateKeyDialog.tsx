import { useState } from "react"
import { AlertTriangle, Download, Eye, EyeOff, Key } from "lucide-react"

import { useExportPrivateKeyQuery } from "@shotgun/hooks/execution"
import { useHyperliquidPrivateKey } from "~/app/trade/perps/_hooks"

import { Button } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import { buttonVariants } from "~/components/ui/Button"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"

import { executionApiBaseUrl } from "~/constants"

type Props = {
  wallet: Wallet
  icon?: boolean
}

const DEFAULT_PK = "******************************************************"

const ExportPrivateKeyDialog = ({ wallet, icon = false }: Props) => {
  const [showPrivateKey, setShowPrivateKey] = useState(false)

  const isHyperliquid = wallet.chain === ChainKeys.HYPERLIQUID

  const { data } = useExportPrivateKeyQuery(executionApiBaseUrl, wallet.address, {
    enabled: showPrivateKey && wallet.address !== "" && !isHyperliquid,
  })

  const { data: hyperliquidData } = useHyperliquidPrivateKey({
    enabled: showPrivateKey && isHyperliquid,
  })

  return (
    <Dialog>
      {icon ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
              <Key size={16} className="stroke-foreground-tertiary" />
            </DialogTrigger>
          </TooltipTrigger>

          <TooltipContent>Export Private Key</TooltipContent>
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button>
            <Download className="size-4" /> Export
          </Button>
        </DialogTrigger>
      )}

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Export Private Key</DialogTitle>
        </DialogHeader>

        <DialogBody className="gap-3">
          <div className="space-y-2">
            <p className="text-foreground-tertiary text-base">Wallet Address</p>
            <div className="flex justify-between rounded-md border p-2">
              {wallet.address} <CopyButton text={wallet.address} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-foreground-tertiary text-base">Private Key</p>
              <Button variant="ghost" size="sm" onClick={() => setShowPrivateKey(!showPrivateKey)}>
                {showPrivateKey ? (
                  <>
                    <Eye size={12} />
                    Hide
                  </>
                ) : (
                  <>
                    <EyeOff size={12} />
                    Show
                  </>
                )}
              </Button>
            </div>
            <div className="flex justify-between gap-2 truncate rounded-md border p-2">
              <p className="truncate">
                {showPrivateKey
                  ? isHyperliquid
                    ? (hyperliquidData ?? DEFAULT_PK)
                    : (data?.key ?? DEFAULT_PK)
                  : DEFAULT_PK}
              </p>
              <CopyButton text={isHyperliquid ? (hyperliquidData ?? "") : (data?.key ?? "")} />
            </div>
          </div>

          <Badge variant="alert" size="lg" className="gap-2">
            <AlertTriangle size={12} className="shrink-0" />
            Warning: Your private keys grant you control over this wallet. DON’T SHARE IT and store
            it securely.
          </Badge>
        </DialogBody>

        <DialogFooter>
          <DialogClose asChild>
            <Button>Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ExportPrivateKeyDialog
