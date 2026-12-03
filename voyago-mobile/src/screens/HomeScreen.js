import { useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import CountryCard from '../components/CountryCard'
import { countryName } from '../data/countries'
import { LM } from '../data/poi'
import useCountries from '../hooks/useCountries'
import usePlaces from '../hooks/usePlaces'
import { useTrip } from '../context/TripProvider'
import { colors } from '../theme'

const PHOTO_TITLES = Object.values(LM)

export default function HomeScreen({ navigation }) {
  const { country, chooseCountry } = useTrip()
  const { countries, status } = useCountries()
  const photos = usePlaces(PHOTO_TITLES)
  const [query, setQuery] = useState('')

  const visible = countries.filter((c) => countryName(c).toLowerCase().includes(query.trim().toLowerCase()))

  function selectCountry(c) {
    chooseCountry(c)
    navigation.navigate('Interese')
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.head}>
        <Text style={styles.brand}>Voyago<Text style={styles.dot}>●</Text></Text>
        <Text style={styles.title}>10 destinații populare</Text>
        <Text style={styles.sub}>Date din REST Countries. Alege țara în care vrei să mergi.</Text>
        <TextInput
          accessibilityLabel="Caută o țară"
          onChangeText={setQuery}
          placeholder="Caută o țară…"
          style={styles.search}
          value={query}
        />
        {status === 'fallback' ? (
          <Text style={styles.sub}>API-ul nu a răspuns, așa că afișăm lista locală de destinații.</Text>
        ) : null}
      </View>

      {status === 'loading' ? (
        <ActivityIndicator color={colors.coral} size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(c) => c.cca2}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <CountryCard
              country={item}
              selected={item.cca2 === country?.code}
              photo={photos[LM[item.cca2]]?.img}
              onSelect={selectCountry}
            />
          )}
          ListEmptyComponent={<Text style={styles.empty}>Nicio destinație găsită. Încearcă alt nume de țară.</Text>}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, paddingTop: 12, gap: 8 },
  brand: { color: colors.ink, fontSize: 24, fontWeight: '800' },
  dot: { color: colors.coral },
  title: { marginTop: 8, color: colors.ink, fontSize: 30, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 15 },
  search: { minHeight: 48, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', fontSize: 16 },
  list: { padding: 20 },
  empty: { color: colors.muted, fontSize: 15, textAlign: 'center', marginTop: 24 },
})
