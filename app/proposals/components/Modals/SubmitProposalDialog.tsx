import React, { useState } from 'react'
import { Copy } from 'react-feather'

import { useSubmitProposalMutation } from '../../hooks'
import { useSettingsStore } from '../../../../stores'
import { ProposalCategory } from '../../types'
import { toast } from 'sonner'
import ShareProposalModal from './ShareProposalDialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../../components/ui/Select'
import { categoryLabelMap } from '../../utils'
import { Button, Input, TextArea } from '../../../../components/ui'
import { copyClipboard } from '../../../../utils'
import { formatAddress } from '../../../../utils/format'
import Loading from '../../../../components/Loading'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../../components/ui/Dialog'

const titleCharLimit = 62
const descriptionCharLimit = 2500
const FORM_HEIGHT_DESKTOP = 'calc(100% - 48px - 44px)' //full height - button height - button spacing
// const FORM_HEIGHT_MOBILE = 'calc(100% - 48px - 40px)'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
}

const SubmitProposalDialog = ({ open, onClose, onSuccess }: Props) => {
  const [createdProposalId, setCreatedProposalId] = useState<string | null>(null)
  const [showShareProposalModal, setShowShareProposalModal] = useState(false)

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

  const { mutate: mutateProposal, isPending: isLoading } = useSubmitProposalMutation()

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

  const handleSubmit = () => {
    if (!category) {
      setCategoryRequired(true)
      return
    }

    if (category === ProposalCategory.BUG_FIX && !address) {
      setIsAddressValid(false)
      return
    }

    mutateProposal(
      { category, address, description, title, url },
      {
        onSuccess: (data) => {
          toast('Proposal successfully created.')
          setCreatedProposalId(data.id)

          if (category !== ProposalCategory.BUG_FIX) {
            setShowShareProposalModal(true)
          } else {
            onSuccess && onSuccess()
            onClose()
          }

          return data
        },
        onError: () => toast('There was an issue creating your proposal. Try again later.'),
      }
    )
  }

  if (showShareProposalModal && createdProposalId)
    return (
      <ShareProposalModal
        id={createdProposalId}
        open={showShareProposalModal}
        onClose={() => {
          onSuccess && onSuccess()
          onClose()
        }}
      />
    )

  // const Wrapper = isDesktop ? ModalCustom : ModalFullPage

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="!max-w-[1000px]">
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Submit Proposal</DialogTitle>
        </DialogHeader>
        <form
          className="custom-scrollbar -mt-2 flex h-full flex-col overflow-y-scroll pr-2 lg:-mt-4"
          style={{ height: FORM_HEIGHT_DESKTOP }}
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-base font-medium">
                Category <span className="text-text-secondary">*</span>
              </label>

              <Select onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full">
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
                <p className="ml-1 text-loss">
                  Please select a category that matches your proposal to proceed.
                </p>
              )}
            </div>

            <div className="h-px bg-border-secondary" />

            <div className="mb-6 flex flex-col gap-2">
              <label htmlFor="title" className="text-base font-medium">
                Title <span className="text-text-secondary">*</span>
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
                <p className="text-loss">{`You've reached the title character limit, max ${titleCharLimit} characters.`}</p>
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <label htmlFor="description" className="text-base font-medium">
              Details <span className="text-text-secondary">*</span>
            </label>

            <TextArea
              id="description"
              value={description}
              className="ml-1 flex-1"
              placeholder="Add details here, try to be as specific as possible"
              onChange={handleDescriptionChange}
            />

            {!isDescriptionValid && (
              <p className="text-loss">{`You've reached the title character limit, max ${descriptionCharLimit} characters.`}</p>
            )}
          </div>

          {isURLRequired && (
            <div className="mt-6 flex flex-col gap-2">
              <label htmlFor="url" className="text-base font-medium">
                URL <span className="text-text-secondary">*</span>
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
                Address <span className="text-text-secondary">*</span>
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
              {!isAddressValid && <p className="text-loss">Required</p>}
            </div>
          )}

          <div className="mb-10 mt-4 flex items-center justify-end gap-2 sm:mb-8 sm:mt-6">
            <p className="text-xs font-medium text-text-secondary">Proposed by:</p>
            {/* <Tooltip trigger={['click']} title="Copied!"> */}
            <div
              className="flex cursor-pointer items-center justify-between gap-1 rounded-md border border-border-secondary bg-background-surface1 px-2 py-1 hover:bg-border"
              onClick={() => copyClipboard(connectedWallet?.address || '')}
            >
              <p className="text-xs text-text-secondary">
                {formatAddress(connectedWallet?.address || '')}
              </p>
              <Copy className="h-[14px] w-[14px] shrink-0" />
            </div>
            {/* </Tooltip> */}
          </div>
        </form>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button
              type="submit"
              className="w-full"
              onClick={handleSubmit}
              disabled={isButtonDisabled || isLoading}
            >
              {isLoading ? <Loading className="flex justify-center" size={24} /> : <p>Submit</p>}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SubmitProposalDialog
