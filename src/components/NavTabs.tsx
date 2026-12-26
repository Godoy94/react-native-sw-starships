import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useFleetStore } from '../store/fleetStore'
import { colors } from '../theme/colors'

export type TabKey = 'hangar' | 'compare' | 'fleet'

export function NavTabs({ active }: { active: TabKey }) {
  const router = useRouter()
  const count = useFleetStore((s) => s.fleet.length)
  const tabs: { key: TabKey; label: string; name: string; href: '/' | '/compare' | '/fleet' }[] = [
    { key: 'hangar', label: '🚀 Hangar', name: 'Hangar', href: '/' },
    { key: 'compare', label: '⚖️ Comparar', name: 'Comparar', href: '/compare' },
    { key: 'fleet', label: count > 0 ? `⭐ Frota (${count})` : '⭐ Frota', name: 'Frota', href: '/fleet' },
  ]
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.key === active
        return (
          <Pressable
            key={tab.key}
            onPress={() => {
              if (!selected) router.replace(tab.href)
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.name}
            style={[styles.tab, selected && styles.tabActive]}
          >
            <Text style={[styles.label, selected && styles.labelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, backgroundColor: colors.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: colors.border },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabActive: { backgroundColor: colors.primary },
  label: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  labelActive: { color: colors.onPrimary },
})
