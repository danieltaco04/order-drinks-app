import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import type { OrderSummary } from "../../shared/drinks"

export type RootStackParamList = {
  Cover: undefined
  Menu: { restore?: OrderSummary } | undefined
  Confirm: { order: OrderSummary }
  Bartender: undefined
}

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>
