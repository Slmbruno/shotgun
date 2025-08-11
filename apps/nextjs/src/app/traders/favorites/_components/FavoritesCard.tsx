import React from "react"
import { Star } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"

import { Card, CardHeader, CardTitle } from "~/components/Card"
import { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"

import { cn } from "@shotgun/utils"

import { FavoritesMenu } from "."
import AddListDialog from "./FavoritesMenu/AddListDialog"

const FavoritesCard = () => {
  const [{ traderType }] = useFavoritesQueryState()

  return (
    <Card title="My Favorites Lists" className="flex min-h-0 flex-1 flex-col">
      <CardHeader className="py-2!">
        <CardTitle>
          <Star className="stroke-foreground-tertiary size-4" />
          My Favorites Lists
          <AddListDialog type={traderType}>
            <DialogTrigger
              className={cn(buttonVariants({ variant: "ghost" }), "text-primary ml-auto")}
            >
              New list
            </DialogTrigger>
          </AddListDialog>
        </CardTitle>
      </CardHeader>

      <FavoritesMenu />
    </Card>
  )
}

export default FavoritesCard
