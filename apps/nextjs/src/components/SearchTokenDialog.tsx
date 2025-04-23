import React, { useState } from "react"
import { Search } from "lucide-react"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

type Props = {
  onSubmitClick: React.Dispatch<React.SetStateAction<string>>
}

const SearchTokenDialog = ({ onSubmitClick }: Props) => {
  const [inputValue, setInputValue] = useState("")

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Search className="size-3 lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Search</DialogTitle>
        </DialogHeader>

        <form>
          <div className="px-3 py-4">
            <Input
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              className="bg-background"
              placeholder="Search Token"
              onChange={(e) => setInputValue(e.target.value)}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="submit"
                className="w-full"
                onClick={() => onSubmitClick(inputValue)}
                disabled={inputValue.length === 0}
              >
                Search
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default SearchTokenDialog
