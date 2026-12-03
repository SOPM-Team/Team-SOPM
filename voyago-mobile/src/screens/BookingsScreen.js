import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import EmptyState from '../components/EmptyState'
import { useTrip } from '../context/TripProvider'
import { eur } from '../lib/format'
import { colors } from '../theme'

export default function BookingsScreen({ navigation }) {
  const { bookings, deleteBooking } = useTrip()
  const data = [...bookings].reverse()

  function confirmDelete(b) {
    Alert.alert('Ștergi rezervarea?', `${b.country} (${b.id})`, [
      { text: 'Anulează', style: 'cancel' },
      { text: 'Șterge', style: 'destructive', onPress: () => deleteBooking(b.id) },
    ])
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={data}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.title}>Rezervările mele</Text>}
        ListEmptyComponent={
          <EmptyState
            title="Nu ai nicio rezervare încă"
            text="După ce confirmi bugetul, rezervarea apare aici."
            cta="Alege o destinație"
            onPress={() => navigation.navigate('Destinații')}
          />
        }
        renderItem={({ item: b }) => (
          <View style={styles.card}>
            <Image source={{ uri: b.flag }} style={styles.flag} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.country}>{b.country}</Text>
              <Text style={styles.meta}>{b.id} · {b.status}</Text>
              <Text style={styles.meta}>{b.days} zile · {b.travelers} pers. · {new Date(b.date).toLocaleDateString('ro-RO')}</Text>
              <Text style={styles.total}>{eur(b.total)}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Șterge rezervarea ${b.id}`} onPress={() => confirmDelete(b)} style={styles.del}>
              <Text style={styles.delText}>Șterge</Text>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 20 },
  title: { color: colors.ink, fontSize: 26, fontWeight: '800', marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 12, borderRadius: 16, backgroundColor: colors.card },
  flag: { width: 52, height: 36, borderRadius: 6 },
  country: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  meta: { color: colors.muted, fontSize: 13 },
  total: { marginTop: 4, color: colors.ink, fontSize: 18, fontWeight: '800' },
  del: { paddingVertical: 10, paddingHorizontal: 8 },
  delText: { color: '#9a462c', fontSize: 13, fontWeight: '600' },
})
