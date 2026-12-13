import "./src/i18n"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { SafeAreaProvider } from "react-native-safe-area-context"
import Toast from "react-native-toast-message"
import type { RootStackParamList } from "./src/navigation"
import BartenderScreen from "./src/screens/BartenderScreen"
import ConfirmScreen from "./src/screens/ConfirmScreen"
import CoverScreen from "./src/screens/CoverScreen"
import MenuScreen from "./src/screens/MenuScreen"

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, statusBarStyle: "dark" }}>
          <Stack.Screen name="Cover" component={CoverScreen} options={{ statusBarStyle: "light" }} />
          <Stack.Screen name="Menu" component={MenuScreen} />
          <Stack.Screen name="Confirm" component={ConfirmScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Bartender" component={BartenderScreen} options={{ statusBarStyle: "light" }} />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast topOffset={56} />
    </SafeAreaProvider>
  )
}
