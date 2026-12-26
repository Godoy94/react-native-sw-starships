import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { ShipCard } from '../components/ShipCard'
import { Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { fetchStarships } from '../services/starshipApi'
import { inFleet, useFleetStore } from '../store/fleetStore'
import { colors } from '../theme/colors'
import {
  HYPER_CLASSES,
  SORT_OPTIONS,
  classLabel,
  filterShips,
  hasActiveFilters,
  listClasses,
  pluralize,
  toFleetShip,
  type HyperClass,
  type SortKey,
} from '../utils/starships'

export default function HangarScreen() {
  const router = useRouter()
  const fleet = useFleetStore((s) => s.fleet)
  const toggleFleet = useFleetStore((s) => s.toggleFleet)
  const compare = useFleetStore((s) => s.compare)
  const setCompareSlot = useFleetStore((s) => s.setCompareSlot)
  const { data, loading, error, reload } = useAsync(fetchStarships, [])

  const [query, setQuery] = useState('')
  const [starshipClass, setStarshipClass] = useState<string | null>(null)
  const [hyper, setHyper] = useState<HyperClass | null>(null)
  const [sort, setSort] = useState<SortKey>('name')

  const all = useMemo(() => data ?? [], [data])
  const classes = useMemo(() => listClasses(all), [all])
  const filters = { query, starshipClass, hyper, sort }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const visible = useMemo(() => filterShips(all, filters), [all, query, starshipClass, hyper, sort])
  const filtered = hasActiveFilters(filters)

  const clearFilters = () => {
    setQuery('')
    setStarshipClass(null)
    setHyper(null)
  }

  const sendToCompare = (id: string) => {
    const slot: 0 | 1 = compare[0] === null || compare[0] === id ? 0 : 1
    setCompareSlot(slot, id)
    router.push('/compare')
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="hangar" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Hangar de naves</Text>
              <Text style={styles.heroText}>
                {all.length > 0 && !loading ? `${all.length} naves da SWAPI. ` : ''}Veja a ficha técnica, compare naves lado a lado e monte sua frota.
              </Text>
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar nave, modelo ou fabricante…" />
            <Text style={styles.filterLabel}>Hiperdrive</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todos" selected={hyper === null} onPress={() => setHyper(null)} />
              {HYPER_CLASSES.map((h) => (
                <Chip key={h.key} label={h.label} selected={hyper === h.key} onPress={() => setHyper(hyper === h.key ? null : h.key)} />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Classe</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Todas" selected={starshipClass === null} onPress={() => setStarshipClass(null)} />
              {classes.map((c) => (
                <Chip
                  key={c}
                  label={classLabel(c)}
                  selected={starshipClass?.toLowerCase() === c.toLowerCase()}
                  onPress={() => setStarshipClass(starshipClass?.toLowerCase() === c.toLowerCase() ? null : c)}
                />
              ))}
            </ScrollView>
            <Text style={styles.filterLabel}>Ordenar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {SORT_OPTIONS.map((s) => (
                <Chip key={s.key} label={s.label} selected={sort === s.key} onPress={() => setSort(s.key)} />
              ))}
            </ScrollView>
            {!loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {pluralize(visible.length, 'nave encontrada', 'naves encontradas')}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <ShipCard
            ship={item}
            favorite={inFleet(fleet, item.id)}
            onPress={() => router.push({ pathname: '/starship/[id]', params: { id: item.id } })}
            onToggleFavorite={() => toggleFleet(toFleetShip(item))}
            onCompare={() => sendToCompare(item.id)}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Abrindo o hangar…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState
              emoji="🌌"
              title="Nenhuma nave encontrada"
              hint={filtered ? 'Tente outro termo ou remova os filtros.' : 'A API não retornou naves.'}
              actionLabel={filtered ? 'Limpar filtros' : 'Recarregar'}
              onAction={filtered ? clearFilters : reload}
            />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { gap: 8, paddingRight: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
})
