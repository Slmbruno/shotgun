"use client"

import React, { useState } from "react"
import Image from "next/image"
import { toast } from "sonner"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllListsQuery, useImportWalletsMutation } from "@shotgun/hooks/favorites"

import { Button, Switch, TextArea } from "~/components/ui"
import {
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { TraderType } from "@shotgun/types"

import { apiBaseUrl } from "~/constants"
import { convertImportedWallet, detectImportType, parseImportData } from "../utils"

const ImportFavoriteWalletsDialog = ({
  initialSelectedListId,
  onClose,
}: {
  initialSelectedListId?: string
  onClose: () => void
}) => {
  const [addToList, setAddToList] = useState(initialSelectedListId !== undefined)
  const [inputValue, setInputValue] = useState("")
  const [selectedListId, setSelectedListId] = useState(initialSelectedListId ?? "")

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.SPOT })

  const { mutate: importWallets } = useImportWalletsMutation(apiBaseUrl, { type: TraderType.SPOT })

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const onSubmit = () => {
    const detectedType = detectImportType(inputValue)

    if (detectedType === "unknown") {
      toast.error("Invalid format")
      return
    }

    const parsedData = parseImportData(inputValue, detectedType)

    if (!parsedData) {
      toast.error("Failed to parse import data")
      return
    }

    const walletsToImport = parsedData.map((wallet) => {
      const walletToImport = convertImportedWallet(wallet, kols)

      if (addToList) {
        walletToImport.existing_list = selectedListId
      }

      return walletToImport
    })

    importWallets(walletsToImport, {
      onSuccess: () => {
        onClose()
        setInputValue("")
        setSelectedListId("")
        setAddToList(false)
      },
    })
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Import Wallets</DialogTitle>
      </DialogHeader>

      <DialogBody className="space-y-4">
        <TextArea
          placeholder="Paste your exported wallets here"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />

        <div className="flex flex-col gap-3">
          <div className="flex w-full items-center justify-between">
            <p className="text-foreground-secondary text-xs">Add to a single list</p>
            <Switch checked={addToList} onCheckedChange={setAddToList} />
          </div>

          {addToList && (
            <Select value={selectedListId} onValueChange={setSelectedListId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a list" />
              </SelectTrigger>
              <SelectContent>
                {lists?.map((list) => (
                  <SelectItem key={list._id} value={list._id}>
                    {list.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-foreground-tertiary text-xs">Supported wallet imports:</p>

          <div className="flex flex-wrap gap-2">
            <div className="flex w-fit items-center gap-2 rounded-md border px-2 py-1.5">
              <Image src="/imports/Axiom.svg" alt="Axiom-import" width={12} height={12} />
              <p>Axiom</p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-md border px-2 py-1.5">
              <Image src="/imports/gmgn.svg" alt="GMGN-import" width={12} height={12} />
              <p>GMGN</p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-md border px-2 py-1.5">
              <Image src="/imports/bullx.svg" alt="BullX-import" width={12} height={12} />
              <p>BullX</p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-md border px-2 py-1.5">
              <Image src="/imports/padre.svg" alt="Padre-import" width={12} height={12} />
              <p>Padre</p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-md border px-2 py-1.5">
              <Image src="/imports/photon.svg" alt="Photon-import" width={12} height={12} />
              <p>Photon</p>
            </div>
          </div>
        </div>
      </DialogBody>

      <DialogFooter>
        <Button className="w-full" onClick={onSubmit} disabled={!inputValue}>
          Import
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export default ImportFavoriteWalletsDialog
