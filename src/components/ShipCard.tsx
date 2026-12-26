import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { Starship } from '../types'
import { classLabel, formatCredits, formatValue, shipEmoji } from '../utils/starships'

interface Props {
  ship: Starship
  favorite: boolean
  onPress: () => void
  onToggleFavorite: () => void
  onCompare: () => void
}

export function ShipCard({ ship, favorite, onPress, onToggleFavorite, onCompare }: Props) {
  return (
    <View style={styles.card}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Ver ficha de ${ship.name}`} style={({ pressed }) => [styles.main, pressed && { opacity: 0.85 }]}>
        <View style={styles.top}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{shipEmoji(ship.starshipClass)}</Text>
          </View>
          <View style={{ flex: 1, paddingRight: 30 }}>
            <Text style={styles.name} numberOfLines={1}>
              {ship.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {classLabel(ship.starshipClass)}
            </Text>
          </View>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Hiperdrive</Text>
            <Text style={styles.statValue}>{formatValue(ship.hyperdriveRating)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Tripulação</Text>
            <Text style={styles.statValue} numberOfLines={1}>
              {formatValue(ship.crew)}
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Custo</Text>
            <Text style={styles.statValue} numberOfLines={1}>
              {formatCredits(ship.costInCredits)}
            </Text>
          </View>
        </View>
      </Pressable>
      <Pressable onPress={onCompare} accessibilityRole="button" accessibilityLabel={`Comparar ${ship.name}`} style={({ pressed }) => [styles.compare, pressed && { opacity: 0.8 }]}>
        <Text style={styles.compareText}>⚖️ Comparar</Text>
      </Pressable>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remover ${ship.name} da frota` : `Adicionar ${ship.name} à frota`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        style={styles.star}
      >
        <Text style={styles.starText}>{favorite ? '⭐' : '☆'}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  main: { padding: 14, gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 26 },
  name: { color: colors.text, fontSize: 17, fontWeight: '800' },
  meta: { color: colors.textMuted, fontSize: 13 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: 12, padding: 8, gap: 2 },
  statLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  statValue: { color: colors.primary, fontSize: 13, fontWeight: '800' },
  compare: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 9, alignItems: 'center' },
  compareText: { color: colors.accent, fontWeight: '700', fontSize: 13 },
  star: { position: 'absolute', right: 8, top: 10, width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 22, color: colors.primary },
})
