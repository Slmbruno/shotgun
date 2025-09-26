import React, { useEffect, useState } from "react"
import { Check } from "lucide-react"

import {
  useAddToListMutation,
  useCreateFavoriteMutation,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"

import EmojiPickerDialog from "~/components/EmojiPickerDialog"
import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { getRandomEmoji } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"

const isValidSolanaAddress = (address: string): boolean => {
  return /^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(address.trim())
}

const AddFavoriteWalletDialog = () => {
  const [open, setOpen] = useState(false)
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false)
  const [openListPopover, setOpenListPopover] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [walletName, setWalletName] = useState("")
  const [emoji, setEmoji] = useState<string | null>(null)
  const [addressError, setAddressError] = useState("")
  const [selectedLists, setSelectedLists] = useState<string[]>([])

  const isAddressValid = walletAddress.trim() === "" || isValidSolanaAddress(walletAddress)
  const canSubmit = walletAddress.trim() !== "" && isAddressValid && walletName.trim() !== ""

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: TraderType.SPOT })
  const createFavoriteMutation = useCreateFavoriteMutation(apiBaseUrl, {
    type: TraderType.SPOT,
    protocol: SpotProtocolKeys.SOLANA,
  })

  const { mutate: addUserToListMutation } = useAddToListMutation(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  useEffect(() => {
    if (createFavoriteMutation.isSuccess) {
      setOpen(false)
    }
  }, [createFavoriteMutation.isSuccess])

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setWalletAddress(value)

    if (value.trim() !== "" && !isValidSolanaAddress(value)) {
      setAddressError("Invalid Solana address")
    } else {
      setAddressError("")
    }
  }

  const onSubmit = async () => {
    if (!canSubmit) return

    const res = await createFavoriteMutation.mutateAsync({
      address: walletAddress.trim(),
      name: walletName.trim(),
      protocol: SpotProtocolKeys.SOLANA,
    })

    await Promise.all(
      selectedLists.map((listId) => addUserToListMutation({ id: listId, favorite_id: res._id }))
    )
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)

    if (!newOpen) {
      setWalletAddress("")
      setWalletName("")
      setEmoji(getRandomEmoji())
      setAddressError("")
      setSelectedLists([])
    }
  }

  const toggleListSelection = (listId: string) => {
    setSelectedLists((prev) =>
      prev.includes(listId) ? prev.filter((id) => id !== listId) : [...prev, listId]
    )
  }

  const getSelectedListsText = () => {
    if (selectedLists.length === 0) return "Select lists (optional)"

    if (selectedLists.length === 1) {
      const list = lists?.find((l) => l._id === selectedLists[0])

      return list?.name || "1 list selected"
    }

    return `${selectedLists.length} lists selected`
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">Add Wallet</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Wallet</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Input
                placeholder="Paste wallet address here"
                value={walletAddress}
                onChange={handleAddressChange}
                className={addressError ? "border-red-500" : ""}
              />
              {addressError && <p className="text-sm text-red-500">{addressError}</p>}
            </div>

            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={() => setOpenEmojiPicker(true)}>
                    {emoji ? emoji : "👀"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Change emoji</TooltipContent>
              </Tooltip>

              <EmojiPickerDialog
                onSubmit={(emoji) => setEmoji(emoji)}
                open={openEmojiPicker}
                setOpen={setOpenEmojiPicker}
              />

              <Input
                placeholder="Name your wallet"
                className="w-full"
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
              />
            </div>

            {Boolean(lists?.length && lists.length > 0) && (
              <Popover open={openListPopover} onOpenChange={setOpenListPopover}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {getSelectedListsText()}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[328px] p-0" align="start">
                  <div className="max-h-60 overflow-auto">
                    {lists?.map((list) => (
                      <button
                        key={list._id}
                        className="hover:bg-accent-popover flex w-full cursor-pointer items-center justify-between space-x-2 px-3 py-2"
                        onClick={() => toggleListSelection(list._id)}
                      >
                        <span className="text-sm">{list.name}</span>
                        {selectedLists.includes(list._id) && (
                          <Check className="stroke-positive size-4" />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-full"
            onClick={onSubmit}
            disabled={!canSubmit || createFavoriteMutation.isPending}
          >
            {createFavoriteMutation.isPending ? "Adding..." : "Add Wallet"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddFavoriteWalletDialog
