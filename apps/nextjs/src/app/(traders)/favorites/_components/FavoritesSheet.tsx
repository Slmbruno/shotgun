import React from "react"
import { Star } from "lucide-react"

import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import FavoritesMenu from "./FavoritesMenu"

const FavoritesSheet = () => {
  return (
    <Dialog>
      <DialogTrigger className="p-2">
        <Star size={16} className="stroke-primary" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <FavoritesMenu />
      </DialogContent>
    </Dialog>
  )
}

export default FavoritesSheet
