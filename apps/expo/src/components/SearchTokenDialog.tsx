import { useState } from "react"
import { View } from "react-native"

import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"
import { Text } from "~/components/ui/text"

import { Search } from "../lib/icons/Search"

type Props = {
  onSubmitClick: React.Dispatch<React.SetStateAction<string>>
}

const SearchTokenDialog = ({ onSubmitClick }: Props) => {
  const [inputValue, setInputValue] = useState("")

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Search size={16} className="size-3 stroke-text-secondary lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <Text>Search</Text>
          </DialogTitle>
        </DialogHeader>

        <View className="px-3 py-4">
          <Input
            //   prefix={<Search size={16} className="stroke-text-secondary" />}
            value={inputValue}
            className="bg-[#1E2034]"
            placeholder="Search Token"
            onChangeText={(text) => setInputValue(text)}
          />
        </View>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              onPress={() => onSubmitClick(inputValue)}
              disabled={inputValue.length === 0}
            >
              <Text>Search</Text>
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SearchTokenDialog
