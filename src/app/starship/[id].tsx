import { useLocalSearchParams, useRouter } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchStarship, fetchStarships } from '../../services/starshipApi'
import { inFleet, useFleetStore } from '../../store/fleetStore'
import { colors } from '../../theme/colors'
import { classLabel, consumablesLabel, formatCredits, formatValue, pluralize, shipEmoji, toFleetShip } from '../../utils/starships'

export default function StarshipDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { data: ship, loading, error, reload } = useAsync(() => fetchStarship(id ?? ''), [id])
  const all = useAsync(fetchStarships, [])
  const fleet = useFleetStore((s) => s.fleet)
  const toggleFleet = useFleetStore((s) => s.toggleFleet)
  const compare = useFleetStore((s) => s.compare)
  const setCompareSlot = useFleetStore((s) => s.setCompareSlot)

  if (loading) return <LoadingState label="Carregando ficha técnica…" />
  if (error || !ship) {
    return (
      <View style={styles.center}>
        <ErrorState message={error ?? 'Nave não encontrada.'} onRetry={reload} />
        <Button label="Voltar ao hangar" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    )
  }

  const favorite = inFleet(fleet, ship.id)
  const related = (all.data ?? []).filter((s) => s.id !== ship.id && s.starshipClass.toLowerCase() === ship.starshipClass.toLowerCase()).slice(0, 6)

  const rows: [string, string][] = [
    ['Modelo', ship.model || 'Desconhecido'],
    ['Fabricante', ship.manufacturer || 'Desconhecido'],
    ['Classe', classLabel(ship.starshipClass)],
    ['Custo', formatCredits(ship.costInCredits)],
    ['Comprimento', formatValue(ship.length, ' m')],
    ['Velocidade atmosférica', formatValue(ship.maxAtmospheringSpeed, ' km/h')],
    ['Tripulação', formatValue(ship.crew)],
    ['Passageiros', formatValue(ship.passengers)],
    ['Capacidade de carga', formatValue(ship.cargoCapacity, ' kg')],
    ['Consumíveis', consumablesLabel(ship.consumables)],
    ['Hiperdrive', formatValue(ship.hyperdriveRating)],
    ['MGLT', formatValue(ship.mglt)],
    ['Filmes', pluralize(ship.films.length, 'filme', 'filmes')],
  ]

  const compareThis = () => {
    const slot: 0 | 1 = compare[0] === null || compare[0] === ship.id ? 0 : 1
    setCompareSlot(slot, ship.id)
    router.push('/compare')
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{shipEmoji(ship.starshipClass)}</Text>
        </View>
        <Text style={styles.name}>{ship.name}</Text>
        <View style={styles.badges}>
          <Badge label={classLabel(ship.starshipClass)} />
          <Badge label={`Hiperdrive ${formatValue(ship.hyperdriveRating)}`} tone="accent" />
        </View>
      </View>

      <View style={styles.highlights}>
        {[
          ['Hiperdrive', formatValue(ship.hyperdriveRating)],
          ['Tripulação', formatValue(ship.crew)],
          ['Custo', formatCredits(ship.costInCredits)],
        ].map(([label, value]) => (
          <View key={label} style={styles.highlight}>
            <Text style={styles.highlightValue} numberOfLines={2}>
              {value}
            </Text>
            <Text style={styles.highlightLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          label={favorite ? '⭐ Na frota' : '☆ Adicionar à frota'}
          variant={favorite ? 'secondary' : 'primary'}
          accessibilityLabel={favorite ? `Remover ${ship.name} da frota` : `Adicionar ${ship.name} à frota`}
          onPress={() => toggleFleet(toFleetShip(ship))}
          style={{ flex: 1 }}
        />
        <Button label="⚖️ Comparar" variant="secondary" accessibilityLabel={`Comparar ${ship.name}`} onPress={compareThis} style={{ flex: 1 }} />
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Ficha técnica</Text>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value}</Text>
          </View>
        ))}
      </Card>

      {related.length > 0 ? (
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Mesma classe</Text>
          <View style={styles.related}>
            {related.map((s) => (
              <Button
                key={s.id}
                label={`${shipEmoji(s.starshipClass)} ${s.name}`}
                variant="secondary"
                accessibilityLabel={`Ver ficha de ${s.name}`}
                onPress={() => router.push({ pathname: '/starship/[id]', params: { id: s.id } })}
              />
            ))}
          </View>
        </Card>
      ) : null}

      <Text style={styles.source}>Dados: SWAPI (swapi.info). Nomes de naves e modelos em inglês, como na origem.</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', padding: 16, gap: 8, backgroundColor: colors.background },
  hero: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  avatar: { width: 100, height: 100, borderRadius: 34, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  avatarText: { fontSize: 54 },
  name: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  highlights: { flexDirection: 'row', gap: 8 },
  highlight: { flex: 1, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 10, alignItems: 'center', gap: 2 },
  highlightValue: { color: colors.primary, fontSize: 14, fontWeight: '900', textAlign: 'center' },
  highlightLabel: { color: colors.textMuted, fontSize: 12 },
  actions: { flexDirection: 'row', gap: 10 },
  section: { gap: 8 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  rowLabel: { color: colors.textMuted, fontSize: 14 },
  rowValue: { color: colors.text, fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  related: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  source: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
})
