import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { countryName } from '../data/countries'
import { colors } from '../theme'

export default function CountryCard({ country, selected, photo, onSelect }) {
  const capital = country.capital?.[0]
  const currency = Object.values(country.currencies || {})[0]?.name
  const population = (country.population / 1e6).toFixed(1)

  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
      <View>
        <Image source={{ uri: photo || country.flags.png }} style={styles.photo} resizeMode="cover" />
        <Image source={{ uri: country.flags.png }} style={styles.flag} resizeMode="cover" />
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{countryName(country)}</Text>
        <View style={styles.chips}>
          {capital ? <Text style={styles.chip}>{capital}</Text> : null}
          <Text style={styles.chip}>{population} mil. loc.</Text>
          {currency ? <Text style={styles.chip}>{currency}</Text> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Alege destinația ${countryName(country)}`}
          onPress={() => onSelect(country)}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{selected ? 'Destinație aleasă ✓' : 'Alege destinația'}</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { marginBottom: 18, borderRadius: 20, backgroundColor: colors.card, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  cardSelected: { borderColor: colors.coral },
  photo: { width: '100%', height: 170, backgroundColor: colors.chip },
  flag: { position: 'absolute', left: 14, bottom: 12, width: 40, height: 28, borderRadius: 6, borderWidth: 2, borderColor: '#fff' },
  body: { padding: 16, gap: 10 },
  name: { color: colors.ink, fontSize: 22, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.chip, color: colors.green, fontSize: 13, fontWeight: '600', overflow: 'hidden' },
  button: { marginTop: 4, paddingVertical: 12, borderRadius: 999, backgroundColor: colors.coral, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
})
