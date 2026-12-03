import { useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import EmptyState from '../components/EmptyState'
import { PROMO_CODE, STAYS, calcBudget, normalizeBudget, totalOf, withDefaults } from '../lib/budget'
import { newBookingId } from '../lib/checkout'
import { eur } from '../lib/format'
import { useTrip } from '../context/TripProvider'
import { colors } from '../theme'

function NumberField({ label, value, onChangeText }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} keyboardType="numeric" onChangeText={onChangeText} style={styles.input} value={String(value)} />
    </View>
  )
}

function BudgetContent({ country, navigation }) {
  const { pois, budget, setBudget, addBooking } = useTrip()
  const saved = withDefaults(budget)
  // formularul păstrează textul tastat; în stare/AsyncStorage se salvează valorile curățate
  const [form, setForm] = useState({ days: saved.days, travelers: saved.travelers, stay: saved.stay, flight: saved.flight, daily: saved.daily })
  const [promo, setPromo] = useState(saved.promo)

  function update(name, value) {
    const next = { ...form, [name]: value }
    setForm(next)
    setBudget(normalizeBudget(next, promo))
  }

  function updatePromo(text) {
    const code = text.trim().toUpperCase()
    setPromo(code)
    setBudget(normalizeBudget(form, code))
  }

  const values = normalizeBudget(form, promo)
  const breakdown = calcBudget(values, pois)
  const total = totalOf(breakdown)

  function confirmBooking() {
    Alert.alert('Confirmi rezervarea?', `${country.name} · ${eur(total)} (simulare, nu se plătește nimic).`, [
      { text: 'Anulează', style: 'cancel' },
      {
        text: 'Rezervă',
        onPress: () => {
          addBooking({
            id: newBookingId(),
            country: country.name,
            flag: country.flag,
            days: values.days,
            travelers: values.travelers,
            total,
            date: new Date().toISOString(),
            status: 'Confirmată',
          })
          navigation.navigate('Rezervări')
        },
      },
    ])
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Bugetul tău pentru {country.name}</Text>
      <Text style={styles.sub}>Modifică valorile și vezi totalul actualizat pe loc.</Text>

      <View style={styles.panel}>
        <View style={styles.two}>
          <NumberField label="Număr de zile" value={form.days} onChangeText={(t) => update('days', t)} />
          <NumberField label="Număr de persoane" value={form.travelers} onChangeText={(t) => update('travelers', t)} />
        </View>

        <Text style={styles.label}>Tip de cazare</Text>
        <View style={styles.chips}>
          {Object.entries(STAYS).map(([price, label]) => {
            const active = Number(price) === Number(form.stay)
            return (
              <Pressable key={price} accessibilityRole="button" onPress={() => update('stay', Number(price))} style={[styles.chip, active && styles.chipOn]}>
                <Text style={[styles.chipText, active && styles.chipTextOn]}>{label}</Text>
              </Pressable>
            )
          })}
        </View>

        <View style={styles.two}>
          <NumberField label="Zbor (€ / pers.)" value={form.flight} onChangeText={(t) => update('flight', t)} />
          <NumberField label="Zilnic (€ / pers.)" value={form.daily} onChangeText={(t) => update('daily', t)} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Cod promoțional (încearcă {PROMO_CODE})</Text>
          <TextInput accessibilityLabel="Cod promoțional" autoCapitalize="characters" onChangeText={updatePromo} style={styles.input} value={promo} />
        </View>
        <Text style={styles.sub}>Cazarea se calculează pentru o cameră la 2 persoane; nopți = zile. Puncte de interes bifate: {pois.length}.</Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total estimat</Text>
        <Text style={styles.total}>{eur(total)}</Text>
        <Text style={styles.summaryLabel}>
          {eur(total / values.travelers)} / persoană · {values.days} zile{values.promo === PROMO_CODE ? ' · −10% la zbor' : ''}
        </Text>
        {Object.entries(breakdown).map(([label, n]) => (
          <View key={label} style={{ marginTop: 12 }}>
            <View style={styles.sumRow}>
              <Text style={styles.sumText}>{label}</Text>
              <Text style={styles.sumText}>{eur(n)}</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${total ? (n / total) * 100 : 0}%` }]} />
            </View>
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={confirmBooking} style={styles.reserve}>
          <Text style={styles.reserveText}>Confirmă rezervarea</Text>
        </Pressable>
      </View>
    </ScrollView>
  )
}

export default function BudgetScreen({ navigation }) {
  const { country } = useTrip()
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {country ? (
        // key: formularul se reinițializează când se schimbă țara
        <BudgetContent key={country.code} country={country} navigation={navigation} />
      ) : (
        <EmptyState title="Alege mai întâi o destinație" text="Bugetul se bazează pe destinația și selecțiile tale." cta="Vezi destinațiile" onPress={() => navigation.navigate('Destinații')} />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40, gap: 12 },
  title: { color: colors.ink, fontSize: 26, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 14 },
  panel: { padding: 16, borderRadius: 18, backgroundColor: colors.card, gap: 12 },
  two: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 6 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  input: { minHeight: 46, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.chip },
  chipOn: { backgroundColor: colors.green },
  chipText: { color: colors.green, fontSize: 13, fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  summary: { padding: 20, borderRadius: 20, backgroundColor: colors.ink },
  summaryLabel: { color: '#ffffffb3', fontSize: 14 },
  total: { color: '#fff', fontSize: 40, fontWeight: '800', marginVertical: 4 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumText: { color: '#fff', fontSize: 14 },
  bar: { height: 6, marginTop: 6, borderRadius: 3, backgroundColor: '#ffffff26', overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: '#c9f06a' },
  reserve: { marginTop: 24, paddingVertical: 14, borderRadius: 999, backgroundColor: '#c9f06a', alignItems: 'center' },
  reserveText: { color: colors.ink, fontWeight: '800', fontSize: 16 },
})
