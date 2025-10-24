import { useEffect, useState } from "react"
import { Keypair } from "@solana/web3.js"
import { useQuery } from "@tanstack/react-query"
import bs58 from "bs58"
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
import { decodeData } from "~/lib/decoder"

type Props = {
  wallet: Wallet
  icon?: boolean
}

const DEFAULT_PK = "******************************************************"

const ExportPrivateKeyDialog = ({ wallet, icon = false }: Props) => {
  const [privateKeyString, setPrivateKeyString] = useState<string>("")
  const [showPrivateKey, setShowPrivateKey] = useState(false)

  const isHyperliquid = wallet.chain === ChainKeys.HYPERLIQUID

  const { data } = useExportPrivateKeyQuery(executionApiBaseUrl, wallet.address, {
    enabled: !isHyperliquid, // TODO
  })

  const { data: hyperliquidData } = useHyperliquidPrivateKey({
    enabled: isHyperliquid, // TODO
  })

  const solPk = useQuery({
    queryKey: ["decoded-sol", data?.key],
    queryFn: async () => {
      if (!data?.key) return null
      return await decodeData(data.key)
    },
    enabled: !!data?.key,
  })

  useEffect(() => {
    if (!solPk.data) return

    const binary = atob(solPk.data)
    const secretKeyBytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))

    try {
      Keypair.fromSecretKey(secretKeyBytes)
    } catch {
      return
    }

    const base58Pk = bs58.encode(secretKeyBytes)

    setPrivateKeyString(base58Pk)
  }, [solPk.data])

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
          <div className="space-y-2 truncate">
            <p className="text-foreground-tertiary text-base">Wallet Address</p>
            <div className="flex w-full justify-between truncate rounded-md border p-2">
              <p className="truncate">{wallet.address}</p>
              <CopyButton text={wallet.address} />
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
                    : privateKeyString || DEFAULT_PK
                  : DEFAULT_PK}
              </p>
              <CopyButton text={isHyperliquid ? (hyperliquidData ?? "") : privateKeyString} />
            </div>
          </div>
          <Badge variant="alert" size="lg" className="justify-start gap-2">
            <AlertTriangle size={12} className="shrink-0" />
            <span>
              Warning: Your private keys grant you control over this wallet.
              <br /> DON’T SHARE IT and store it securely.
            </span>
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
