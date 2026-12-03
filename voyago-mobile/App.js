import { ActivityIndicator, StatusBar, Text, View } from 'react-native'
import { DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import TripProvider, { useTrip } from './src/context/TripProvider'
import BookingsScreen from './src/screens/BookingsScreen'
import BudgetScreen from './src/screens/BudgetScreen'
import HomeScreen from './src/screens/HomeScreen'
import PoiScreen from './src/screens/PoiScreen'
import { colors } from './src/theme'

const Tab = createBottomTabNavigator()
const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.coral } }
const icon = (emoji) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>

function Root() {
  const { ready } = useTrip()
  // așteptăm să se citească datele salvate din AsyncStorage
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.coral} size="large" />
      </View>
    )
  }
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.coral }}>
        <Tab.Screen name="Destinații" component={HomeScreen} options={{ tabBarIcon: icon('🌍') }} />
        <Tab.Screen name="Interese" component={PoiScreen} options={{ tabBarLabel: 'Puncte de interes', tabBarIcon: icon('📍') }} />
        <Tab.Screen name="Buget" component={BudgetScreen} options={{ tabBarIcon: icon('💶') }} />
        <Tab.Screen name="Rezervări" component={BookingsScreen} options={{ tabBarIcon: icon('🎫') }} />
      </Tab.Navigator>
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <TripProvider>
        <Root />
      </TripProvider>
    </SafeAreaProvider>
  )
}
