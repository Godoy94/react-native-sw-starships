import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Button, MessageState } from '../components/ui'
import { useFleetStore } from '../store/fleetStore'
import { colors } from '../theme/colors'
import { classLabel, formatValue, pluralize, shipEmoji } from '../utils/starships'

export default function FleetScreen() {
  const router = useRouter()
  const fleet = useFleetStore((s) => s.fleet)
  const removeFromFleet = useFleetStore((s) => s.removeFromFleet)
  const clearFleet = useFleetStore((s) => s.clearFleet)
  const compare = useFleetStore((s) => s.compare)
  const setCompareSlot = useFleetStore((s) => s.setCompareSlot)
  const [confirmClear, setConfirmClear] = useState(false)

  const compareShip = (id: string) => {
    const slot: 0 | 1 = compare[0] === null || compare[0] === id ? 0 : 1
    setCompareSlot(slot, id)
    router.push('/compare')
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={fleet}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="fleet" />
            <Text style={styles.title}>Minha frota</Text>
            <Text style={styles.hint}>
              {fleet.length > 0 ? `${pluralize(fleet.length, 'nave favorita salva', 'naves favoritas salvas')} neste aparelho.` : 'Suas naves favoritas ficam salvas neste aparelho.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              onPress={() => router.push({ pathname: '/starship/[id]', params: { id: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver ficha de ${item.name}`}
              style={({ pressed }) => [styles.main, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{shipEmoji(item.starshipClass)}</Text>
              </View>
              <View style={{ flex: 1, paddingRight: 24 }}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.subtitle}>
                  {classLabel(item.starshipClass)} · Hiperdrive {formatValue(item.hyperdriveRating)}
                </Text>
              </View>
            </Pressable>
            <Pressable onPress={() => compareShip(item.id)} accessibilityRole="button" accessibilityLabel={`Comparar ${item.name}`} hitSlop={6} style={styles.compareBtn}>
              <Text style={styles.compareText}>⚖️</Text>
            </Pressable>
            <Pressable onPress={() => removeFromFleet(item.id)} accessibilityRole="button" accessibilityLabel={`Remover ${item.name} da frota`} hitSlop={8} style={styles.remove}>
              <Text style={styles.removeText}>✕</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<MessageState emoji="⭐" title="Sua frota está vazia" hint="Toque na estrela de uma nave para adicioná-la aqui." actionLabel="Ver hangar" onAction={() => router.replace('/')} />}
        ListFooterComponent={
          fleet.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Remover todas as naves da frota?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearFleet()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar frota" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 26 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 13 },
  compareBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  compareText: { fontSize: 18 },
  remove: { position: 'absolute', right: 10, top: 8 },
  removeText: { color: colors.textMuted, fontSize: 15 },
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
