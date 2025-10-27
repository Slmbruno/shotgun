"use client"

import React, { useMemo, useState } from "react"
import { BookmarkX, Trash } from "lucide-react"
import { BLACKLIST_LIMIT } from "node_modules/@shotgun/zustand/src/useBlacklistStore"
import { toast } from "sonner"

import MainTab from "~/components/MainTab"
import { Button, Input } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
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

import { BlacklistType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useBlacklistStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const BlacklistDialog = () => {
  const [input, setInput] = useState("")
  const [open, setOpen] = useState(false)
  const [selectedTab, setSelectedTab] = useState<BlacklistType>("token")

  const items = useBlacklistStore((s) => s.items)
  const actions = useBlacklistStore((s) => s.actions)

  const { devItems, tokenItems } = useMemo(() => {
    return {
      devItems: items.filter((item) => item.type === "dev"),
      tokenItems: items.filter((item) => item.type === "token"),
    }
  }, [items])

  const handleClick = (type: "token" | "dev") => {
    if (!input.trim()) return

    const tokenItem = {
      value: input.trim(),
      type,
      createdAt: Date.now(),
    }

    if (items.some((item) => item.value === input.trim() && item.type === type)) {
      actions.removeItem(tokenItem)
      toast.success(
        type === "token"
          ? "Token has been removed from hidden"
          : "Dev has been removed from blacklist"
      )
    } else {
      actions.addItem(tokenItem)
      toast.success(type === "token" ? "Token has been hidden" : "Dev has been blacklisted")
    }

    setInput("")
    setOpen(false)
  }
  const isDesktop = useIsDesktop()
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="text-foreground-tertiary hover:text-foreground-secondary"
          variant="ghost"
          size="icon"
        >
          <BookmarkX />
        </Button>
      </DialogTrigger>

      <DialogContent width={isDesktop ? "md" : "mobile"}>
        <DialogHeader>
          <DialogTitle>Blacklist</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <div className="flex items-center justify-center gap-4">
            <Input
              className="w-full"
              value={input}
              placeholder="Enter a Dev or Token Address"
              onChange={(e) => setInput(e.target.value)}
            />

            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant="secondary/80">Blacklist</Button>
              </PopoverTrigger>

              <PopoverContent align="end" className="flex flex-col p-0.5">
                <Button variant="ghost" size="sm" onClick={() => handleClick("token")}>
                  Token
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleClick("dev")}>
                  Dev
                </Button>
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex items-center gap-4 border-b pt-4">
            <MainTab
              role="blacklist-dialog-tab"
              tabs={[
                {
                  label: "Hidden Tokens" + (tokenItems.length > 0 ? ` (${tokenItems.length})` : ""),
                  value: "token",
                },
                {
                  label: "Dev Blacklist" + (devItems.length > 0 ? ` (${devItems.length})` : ""),
                  value: "dev",
                },
              ]}
              activeTab={selectedTab}
              onChange={setSelectedTab}
            />
          </div>

          <div className="flex h-full flex-col gap-2 overflow-auto lg:h-[250px]">
            {(selectedTab === "token" ? tokenItems : devItems).map((item, index) => (
              <div
                className={cn("flex w-full items-center justify-between px-1 py-2", {
                  "border-b":
                    index !== (selectedTab === "token" ? tokenItems : devItems).length - 1,
                })}
                key={item.value}
              >
                <div className="text-foreground-secondary flex min-w-0 flex-1 items-center gap-2 lg:min-w-auto lg:flex-initial">
                  <p className="truncate text-sm">{item.value}</p>
                  <CopyButton text={item.value} size={12} />
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-5! p-0!"
                      onClick={() => actions.removeItem(item)}
                    >
                      <Trash className="stroke-destructive size-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove from blacklist</TooltipContent>
                </Tooltip>
              </div>
            ))}

            {(selectedTab === "token" ? tokenItems : devItems).length === 0 && (
              <p className="text-foreground-tertiary my-auto py-8 text-center">
                No {selectedTab === "token" ? "tokens hidden" : "devs blacklisted"}
              </p>
            )}
          </div>
        </DialogBody>

        <DialogFooter className="flex w-full items-center justify-between!">
          <p className="text-foreground-secondary text-xs">
            {items.length} / {BLACKLIST_LIMIT} blacklisted addresses
          </p>
          <Button variant="destructive" onClick={() => actions.clearItems()}>
            Delete All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default BlacklistDialog
