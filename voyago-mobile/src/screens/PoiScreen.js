import { useMemo } from 'react'
import { Image, Linking, Pressable, SectionList, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import EmptyState from '../components/EmptyState'
import { CATS, LM, MODE, buildPoiItems } from '../data/poi'
import usePlaces from '../hooks/usePlaces'
import { useTrip } from '../context/TripProvider'
import { eur } from '../lib/format'
import { colors } from '../theme'

function PoiRow({ item, selected, place, onToggle }) {
  const hasCoords = place?.lat != null && place?.lon != null
  return (
    <View style={[styles.row, selected && styles.rowSelected]}>
      <Pressable accessibilityRole="button" onPress={() => onToggle(item)} style={styles.rowMain}>
        <View style={styles.thumb}>
          {place?.img ? <Image source={{ uri: place.img }} style={styles.thumbImg} /> : <Text style={styles.emoji}>{item.icon}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>{item.price ? `${eur(item.price)} ${MODE[item.mode]}` : 'Gratuit'}</Text>
        </View>
        <View style={[styles.check, selected && styles.checkOn]}>{selected ? <Text style={styles.tick}>✓</Text> : null}</View>
      </Pressable>
      {hasCoords ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`)}
          style={styles.mapLink}
        >
          <Text style={styles.mapLinkText}>📍 Vezi pe hartă</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export default function PoiScreen({ navigation }) {
  const { country, pois, setPois } = useTrip()
  const items = useMemo(() => (country ? buildPoiItems(country.code) : []), [country])
  const titles = useMemo(
    () => (country ? [LM[country.code], ...items.filter((i) => i.wiki).map((i) => i.wiki)] : []),
    [country, items],
  )
  const places = usePlaces(titles)

  if (!country || items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <EmptyState
          title="Alege mai întâi o destinație"
          text="Punctele de interes depind de țara aleasă."
          cta="Vezi destinațiile"
          onPress={() => navigation.navigate('Destinații')}
        />
      </SafeAreaView>
    )
  }

  const sections = Object.entries(CATS).map(([cat, title]) => ({ title, data: items.filter((i) => i.cat === cat) }))
  const isSelected = (id) => pois.some((p) => p.id === id)
  const toggle = (item) =>
    setPois((current) => (current.some((p) => p.id === item.id) ? current.filter((p) => p.id !== item.id) : [...current, item]))

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={{ gap: 6, marginBottom: 8 }}>
            <Text style={styles.title}>Ce vrei să faci în {country.name}?</Text>
            <Text style={styles.sub}>Bifează ce te interesează. Prețurile sunt estimări în euro și intră în buget.</Text>
          </View>
        }
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
        renderItem={({ item }) => (
          <PoiRow item={item} selected={isSelected(item.id)} place={item.wiki ? places[item.wiki] : null} onToggle={toggle} />
        )}
      />
      <View style={styles.dock}>
        <Text style={styles.dockText}>
          {pois.length ? `${pois.length} ${pois.length === 1 ? 'selecție' : 'selecții'}` : 'Nimic bifat încă'}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Buget')} style={styles.dockBtn}>
          <Text style={styles.dockBtnText}>Calculează bugetul</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 20, paddingBottom: 100 },
  title: { color: colors.ink, fontSize: 26, fontWeight: '800' },
  sub: { color: colors.muted, fontSize: 15 },
  section: { marginTop: 22, marginBottom: 10, color: colors.ink, fontSize: 19, fontWeight: '700' },
  row: { marginBottom: 10, borderRadius: 14, backgroundColor: colors.card, borderWidth: 2, borderColor: 'transparent' },
  rowSelected: { borderColor: colors.green },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 },
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImg: { width: 56, height: 56 },
  emoji: { fontSize: 26 },
  name: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  price: { marginTop: 2, color: colors.muted, fontSize: 13 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.green, borderColor: colors.green },
  tick: { color: '#fff', fontWeight: '700' },
  mapLink: { paddingHorizontal: 12, paddingBottom: 10 },
  mapLinkText: { color: colors.coral, fontSize: 13, fontWeight: '600' },
  dock: { position: 'absolute', left: 16, right: 16, bottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, paddingLeft: 18, borderRadius: 999, backgroundColor: colors.ink },
  dockText: { color: '#fff', fontWeight: '600' },
  dockBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: colors.coral },
  dockBtnText: { color: '#fff', fontWeight: '700' },
})
