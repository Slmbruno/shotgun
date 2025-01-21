import { View } from "react-native"
import { Menu } from "lucide-react-native"

import { User } from "~/lib/icons/Icons"
import { Search } from "~/lib/icons/Search"
import { Text } from "./ui/text"

const Header = () => {
  return (
    <View className="relative flex-row items-center justify-between p-4">
      <Menu />

      <Text className="absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-1/2">
        PERPS TRADERS
      </Text>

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
