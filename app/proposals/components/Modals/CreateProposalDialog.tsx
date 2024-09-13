import React, { useState } from 'react'
import { toast } from 'sonner'
import { Copy } from 'lucide-react'
import { DialogTrigger } from '@radix-ui/react-dialog'

import { useSubmitProposalMutation } from '../../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../../../components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../../components/ui/Dialog'
import Loader from '../../../../components/Loading'
import ShareProposalDialog from './ShareProposalDialog'
import { Button, Input, TextArea } from '../../../../components/ui'

import { categoryLabelMap } from '../../utils'
import { ProposalCategory } from '../../types'
import { copyClipboard } from '../../../../utils'
import { useSettingsStore } from '../../../../stores'
import { formatAddress } from '../../../../utils/format'
import { WALLET_MENU_WIDTH } from '../../../../constants'

const titleCharLimit = 62
const descriptionCharLimit = 2500

interface Props {
  onSuccess?: () => void
}

const CreateProposalDialog = ({ onSuccess }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [createdProposalId, setCreatedProposalId] = useState<string | null>(null)
  const [shareProposalDialog, setShareProposalDialog] = useState(false)

  const [category, setCategory] = useState<ProposalCategory | null>(null)
  const [categoryRequired, setCategoryRequired] = useState(false)

  const [isTitleValid, setIsTitleValid] = useState(true)
  const [isAddressValid, setIsAddressValid] = useState(true)
  const [isDescriptionValid, setIsDescriptionValid] = useState(true)
  const [title, setTitle] = useState('')
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')
  const [url, setURL] = useState('')

  // const inputRef = useAutoFocus()
  // const isDesktop = useIsDesktop()
  const connectedWallet = useSettingsStore((s) => s.wallet)

  const { mutateAsync: mutateProposal, isPending: isLoading } = useSubmitProposalMutation()

  const checkURLRequired = (value: ProposalCategory | null) => {
    return (
      value === ProposalCategory.TOKEN ||
      value === ProposalCategory.PROTOCOL ||
      value === ProposalCategory.CHAIN
    )
  }

  const isURLRequired = checkURLRequired(category)

  const isButtonDisabled =
    !title || !description || (isURLRequired && !url) || !isTitleValid || !isDescriptionValid

  const handleCategoryChange = (value: ProposalCategory | '') => {
    if (value === '') {
      setCategory(null)
      return
    }

    if (!checkURLRequired(value)) {
      setURL('')
    }

    setCategory(value)
    setCategoryRequired(false)
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value

    if (input.length > titleCharLimit) {
      setIsTitleValid(false)
    } else {
      setIsTitleValid(true)
      setTitle(e.target.value)
    }
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const description = e.target.value

    if (description.length > descriptionCharLimit) {
      setIsDescriptionValid(false)
    } else {
      setIsDescriptionValid(true)
      setDescription(e.target.value)
    }
  }

  const handleSubmit = async () => {
    if (!category) {
      setCategoryRequired(true)
      return
    }

    if (category === ProposalCategory.BUG_FIX && !address) {
      setIsAddressValid(false)
      return
    }

    await mutateProposal(
      { category, address, description, title, urlText: url },
      {
        onSuccess: (data) => {
          toast('Proposal successfully created.')
          setCreatedProposalId(data.id)

          if (category !== ProposalCategory.BUG_FIX) {
            setShareProposalDialog(true)
          } else {
            onSuccess && onSuccess()
          }

          setIsOpen(false)
        },
        onError: () => toast('There was an issue creating your proposal. Try again later.'),
      }
    )
  }

  if (shareProposalDialog && createdProposalId)
    return (
      <ShareProposalDialog
        id={createdProposalId}
        open={shareProposalDialog}
        onClose={() => {
          onSuccess && onSuccess()
          setShareProposalDialog(false)
        }}
      />
    )

  // TODO: react hook form
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild disabled={!connectedWallet}>
        <Button className="flex-1" style={{ maxWidth: WALLET_MENU_WIDTH }}>
          Create Proposal
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Submit Proposal</DialogTitle>
        </DialogHeader>

        <form
          className="custom-scrollbar flex h-full flex-col overflow-y-scroll p-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-base font-medium">
                Category <sup className="text-text-secondary">*</sup>
              </label>

              <Select onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full text-primary">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent id="category">
                  {Object.entries(categoryLabelMap).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {categoryRequired && (
                <p className="text-destructive ml-1">
                  Please select a category that matches your proposal to proceed.
                </p>
              )}
            </div>

            <div className="h-px bg-border-secondary" />

            <div className="mb-6 flex flex-col gap-2">
              <label htmlFor="title" className="text-base font-medium">
                Title <sup className="text-text-secondary">*</sup>
              </label>

              <Input
                // ref={inputRef}
                id="title"
                placeholder="Add title here"
                value={title}
                error={!isTitleValid}
                onChange={(e) => handleTitleChange(e)}
              />

              {!isTitleValid && (
                <p className="text-destructive">{`You've reached the title character limit, max ${titleCharLimit} characters.`}</p>
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <label htmlFor="description" className="text-base font-medium">
              Details <sup className="text-text-secondary">*</sup>
            </label>

            <TextArea
              id="description"
              value={description}
              className="ml-1 flex-1"
              placeholder="Add details here, try to be as specific as possible"
              onChange={handleDescriptionChange}
            />

            {!isDescriptionValid && (
              <p className="text-destructive">{`You've reached the title character limit, max ${descriptionCharLimit} characters.`}</p>
            )}
          </div>

          {isURLRequired && (
            <div className="mt-6 flex flex-col gap-2">
              <label htmlFor="url" className="text-base font-medium">
                URL <sup className="text-text-secondary">*</sup>
              </label>

              <Input
                id="url"
                value={url}
                placeholder="Add URL here"
                onChange={(e) => setURL(e.target.value)}
              />
            </div>
          )}

          {category === ProposalCategory.BUG_FIX && (
            <div className="mt-6 flex flex-col gap-2">
              <label htmlFor="address" className="text-base font-medium">
                Address <sup className="text-text-secondary">*</sup>
              </label>
              <Input
                id="address"
                placeholder="Enter the address in which the error occured"
                value={address}
                error={!isAddressValid}
                onChange={(e: React.FormEvent<HTMLInputElement>) => {
                  if (e.currentTarget.value.trim() === '' && !isAddressValid) {
                    setIsAddressValid(true)
                  }

                  setAddress(e.currentTarget.value.trim())
                }}
              />
              {!isAddressValid && <p className="text-destructive">Required</p>}
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-2">
            <p className="text-xs font-medium text-text-secondary">Proposed by:</p>

            <div
              className="flex cursor-pointer items-center justify-between gap-1 rounded-md border border-border-secondary bg-background-surface1 px-2 py-1 hover:bg-border"
              onClick={() => copyClipboard(connectedWallet?.address || '')}
            >
              <p className="text-xs text-text-secondary">
                {formatAddress(connectedWallet?.address || '')}
              </p>
              <Copy className="h-[14px] w-[14px] shrink-0" />
            </div>
          </div>
        </form>

        <DialogFooter className="flex w-full gap-6">
          <Button
            type="submit"
            className="flex w-full justify-center"
            onClick={handleSubmit}
            disabled={isButtonDisabled || isLoading}
          >
            {isLoading ? <Loader className="flex items-center" size={24} /> : <p>Create</p>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateProposalDialog
