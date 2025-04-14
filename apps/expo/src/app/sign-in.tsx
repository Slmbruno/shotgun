import { ScrollView, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

import { Text } from "~/components/ui/text"

const SignIn = () => {
  const handleLogin = () => {}

  return (
    <SafeAreaView className="bg-background h-full">
      <ScrollView contentContainerClassName="h-full">
        <View className="my-auto items-center">
          <Text className="text-5xl font-bold text-green-400">Shotgun.fun</Text>

          <TouchableOpacity
            onPress={handleLogin}
            className="shadow-mg bg-primary mt-5 rounded-md px-6 py-4"
          >
            <Text>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default SignIn
