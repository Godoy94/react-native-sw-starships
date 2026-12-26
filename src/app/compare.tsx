import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Button, Card, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchStarships } from '../services/starshipApi'
import { useFleetStore } from '../store/fleetStore'
import { colors } from '../theme/colors'
import type { Starship } from '../types'
import { classLabel, compareShips, shipEmoji, sortShips, tallyWins } from '../utils/starships'

function ShipPicker({ slot, ships, selected, onSelect }: { slot: 0 | 1; ships: Starship[]; selected: Starship | null; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const side = slot === 0 ? 'A' : 'B'
  return (
    <View style={styles.picker}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={`Escolher nave ${side}`}
        accessibilityState={{ expanded: open }}
        style={[styles.pickerButton, selected && styles.pickerSelected]}
      >
        <Text style={styles.pickerSide}>Nave {side}</Text>
        <Text style={styles.pickerEmoji}>{selected ? shipEmoji(selected.starshipClass) : '❔'}</Text>
        <Text style={styles.pickerName} numberOfLines={2}>
          {selected ? selected.name : 'Escolher'}
        </Text>
        {selected ? (
          <Text style={styles.pickerMeta} numberOfLines={1}>
            {classLabel(selected.starshipClass)}
          </Text>
        ) : null}
      </Pressable>
      {open ? (
        <View style={styles.options}>
          {ships.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => {
                onSelect(s.id)
                setOpen(false)
              }}
              accessibilityRole="button"
              accessibilityLabel={`Usar ${s.name} como nave ${side}`}
              style={[styles.option, selected?.id === s.id && styles.optionSelected]}
            >
              <Text style={styles.optionText} numberOfLines={1}>
                {s.name}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  )
}

export default function CompareScreen() {
  const router = useRouter()
  const { data, loading, error, reload } = useAsync(fetchStarships, [])
  const compare = useFleetStore((s) => s.compare)
  const setCompareSlot = useFleetStore((s) => s.setCompareSlot)
  const swapCompare = useFleetStore((s) => s.swapCompare)

  const ships = useMemo(() => sortShips(data ?? [], 'name'), [data])
  const shipA = ships.find((s) => s.id === compare[0]) ?? null
  const shipB = ships.find((s) => s.id === compare[1]) ?? null
  const rows = shipA && shipB ? compareShips(shipA, shipB) : []
  const wins = tallyWins(rows)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <NavTabs active="compare" />
      <Text style={styles.title}>Comparador lado a lado</Text>
      <Text style={styles.hint}>Escolha duas naves e veja qual leva vantagem em cada característica.</Text>

      {loading ? (
        <LoadingState label="Carregando naves…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <View style={styles.pickers}>
            <ShipPicker slot={0} ships={ships} selected={shipA} onSelect={(id) => setCompareSlot(0, id)} />
            <Text style={styles.vs}>VS</Text>
            <ShipPicker slot={1} ships={ships} selected={shipB} onSelect={(id) => setCompareSlot(1, id)} />
          </View>

          {shipA && shipB ? (
            <>
              <View style={styles.toolbar}>
                <Button label="⇄ Inverter lados" variant="secondary" onPress={swapCompare} style={{ flex: 1 }} />
                <Button
                  label="Limpar"
                  variant="ghost"
                  onPress={() => {
                    setCompareSlot(0, null)
                    setCompareSlot(1, null)
                  }}
                  style={{ flex: 1 }}
                />
              </View>
              <Card style={styles.score}>
                <Text style={styles.scoreText} accessibilityLiveRegion="polite">
                  {wins.a === wins.b
                    ? `Empate: ${wins.a} a ${wins.b}`
                    : wins.a > wins.b
                      ? `🏆 ${shipA.name} vence ${wins.a} a ${wins.b}`
                      : `🏆 ${shipB.name} vence ${wins.b} a ${wins.a}`}
                </Text>
              </Card>
              <Card style={styles.table}>
                {rows.map((row) => (
                  <View key={row.label} style={styles.row}>
                    <Text style={[styles.cell, styles.cellA, row.winner === 'a' && styles.winner]} accessibilityLabel={`${shipA.name}: ${row.a}${row.winner === 'a' ? ', melhor' : ''}`}>
                      {row.winner === 'a' ? '▲ ' : ''}
                      {row.a}
                    </Text>
                    <Text style={styles.rowLabel}>{row.label}</Text>
                    <Text style={[styles.cell, styles.cellB, row.winner === 'b' && styles.winner]} accessibilityLabel={`${shipB.name}: ${row.b}${row.winner === 'b' ? ', melhor' : ''}`}>
                      {row.b}
                      {row.winner === 'b' ? ' ▲' : ''}
                    </Text>
                  </View>
                ))}
              </Card>
              <View style={styles.links}>
                <Button label={`Ficha: ${shipA.name}`} variant="ghost" onPress={() => router.push({ pathname: '/starship/[id]', params: { id: shipA.id } })} />
                <Button label={`Ficha: ${shipB.name}`} variant="ghost" onPress={() => router.push({ pathname: '/starship/[id]', params: { id: shipB.id } })} />
              </View>
            </>
          ) : (
            <MessageState emoji="⚖️" title="Escolha duas naves" hint="Toque em “Nave A” e “Nave B” ou use o botão Comparar de uma nave no hangar." actionLabel="Ir ao hangar" onAction={() => router.replace('/')} />
          )}
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  pickers: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  vs: { color: colors.primary, fontWeight: '900', fontSize: 16, marginTop: 40 },
  picker: { flex: 1, gap: 6 },
  pickerButton: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center', gap: 4, minHeight: 120 },
  pickerSelected: { borderColor: colors.primary },
  pickerSide: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  pickerEmoji: { fontSize: 30 },
  pickerName: { color: colors.text, fontWeight: '800', textAlign: 'center' },
  pickerMeta: { color: colors.textMuted, fontSize: 12 },
  options: { backgroundColor: colors.surfaceAlt, borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  option: { paddingVertical: 9, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  toolbar: { flexDirection: 'row', gap: 10 },
  score: { alignItems: 'center' },
  scoreText: { color: colors.primary, fontWeight: '900', fontSize: 16, textAlign: 'center' },
  table: { padding: 0, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 10, paddingHorizontal: 10, gap: 6 },
  cell: { flex: 1.1, color: colors.text, fontSize: 13, fontWeight: '700' },
  cellA: { textAlign: 'left' },
  cellB: { textAlign: 'right' },
  rowLabel: { flex: 1.2, color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  winner: { color: colors.success },
  links: { flexDirection: 'row', justifyContent: 'space-around', flexWrap: 'wrap' },
})
