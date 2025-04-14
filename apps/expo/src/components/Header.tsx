import React from "react"
import { Text, TouchableOpacity, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { BlurView } from "expo-blur"
import { DrawerNavigationProp } from "@react-navigation/drawer"
import { ParamListBase } from "@react-navigation/native"

import { Menu } from "../lib/icons/Menu"
import { Search } from "../lib/icons/Search"
import Identicon from "./Identicon"
import { Input } from "./ui/input"

type Props = {
  navigation: DrawerNavigationProp<ParamListBase, string, undefined>
}

const Header = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets()

  return (
    <BlurView intensity={10} style={{ flex: 1, paddingTop: top, backgroundColor: "#0F1321D9" }}>
      <View className="h-[60px] flex-row items-center gap-10 px-4">
        <TouchableOpacity
          className="items-center justify-center rounded-full"
          onPress={() => navigation.toggleDrawer()}
        >
          <Menu size={32} className="stroke-primary" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center gap-1 rounded-2xl border border-white/5 px-2">
          <Search size={20} className="stroke-foreground" />
          <Input className="flex-1 border-transparent! bg-gray-50 bg-transparent" />
        </View>

        <Text>
          <Identicon string="faewqsd" />
        </Text>
      </View>
    </BlurView>
  )
}

export default Header
