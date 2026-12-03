import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme'

export default function EmptyState({ title, text, cta, onPress }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      {cta ? (
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
          <Text style={styles.buttonText}>{cta}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { margin: 20, padding: 20, borderRadius: 16, backgroundColor: colors.card, gap: 8 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  text: { color: colors.muted, fontSize: 15 },
  button: { marginTop: 8, paddingVertical: 12, borderRadius: 999, backgroundColor: colors.coral, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
