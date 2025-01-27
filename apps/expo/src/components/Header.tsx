import { View } from "react-native"
import { Menu } from "lucide-react-native"

import { User } from "~/lib/icons/Icons"
import { Search } from "~/lib/icons/Search"
import { Text } from "./ui/text"

const Header = () => {
  return (
    <View className="flex-row items-center justify-between p-4">
      <Menu />
      <View className="absolute left-0 right-0 items-center">
        <Text className="">PERPS TRADERS</Text>
      </View>

      <View className="flex-row gap-3">
        <Search color="white" />
        <View className="rounded-full border border-primary">
          <User />
        </View>
      </View>
    </View>
  )
}

export default Header
