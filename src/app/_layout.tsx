import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { colors } from '../theme/colors'

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.headerBackground },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen name="index" options={{ title: '🚀 Hangar Star Wars' }} />
        <Stack.Screen name="compare" options={{ title: '🚀 Hangar Star Wars' }} />
        <Stack.Screen name="fleet" options={{ title: '🚀 Hangar Star Wars' }} />
        <Stack.Screen name="starship/[id]" options={{ title: 'Ficha técnica' }} />
      </Stack>
    </SafeAreaProvider>
  )
}
