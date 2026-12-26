import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { colors } from '../theme/colors'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  disabled?: boolean
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

export function Button({ label, onPress, variant = 'primary', disabled, accessibilityLabel, style }: ButtonProps) {
  const bg = variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.surfaceAlt : 'transparent'
  const fg = variant === 'ghost' ? colors.textMuted : variant === 'secondary' ? colors.text : colors.onPrimary
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === 'ghost' ? colors.border : bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  )
}

interface ChipProps {
  label: string
  selected: boolean
  onPress: () => void
  emoji?: string
}

export function Chip({ label, selected, onPress, emoji }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={label}
      style={[styles.chip, { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primary : colors.surface }]}
    >
      <Text style={{ color: selected ? colors.onPrimary : colors.text, fontWeight: '600', fontSize: 13 }}>
        {emoji ? `${emoji} ` : ''}
        {label}
      </Text>
    </Pressable>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'accent' | 'success' | 'danger' | 'muted' }) {
  const map = {
    primary: [colors.primarySoft, '#c4b5fd'],
    accent: ['#3d2f0b', colors.accent],
    success: [colors.successSoft, colors.success],
    danger: [colors.dangerSoft, colors.danger],
    muted: [colors.surfaceAlt, colors.textMuted],
  } as const
  const [bg, fg] = map[tone]
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  )
}

export function LoadingState({ label = 'Carregando…' }: { label?: string }) {
  return (
    <View style={styles.state} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.stateHint}>{label}</Text>
    </View>
  )
}

interface MessageProps {
  emoji: string
  title: string
  hint?: string
  actionLabel?: string
  onAction?: () => void
}

export function MessageState({ emoji, title, hint, actionLabel, onAction }: MessageProps) {
  return (
    <View style={styles.state}>
      <Text style={styles.stateEmoji}>{emoji}</Text>
      <Text style={styles.stateTitle}>{title}</Text>
      {hint ? <Text style={styles.stateHint}>{hint}</Text> : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={{ marginTop: 12, minWidth: 180 }} /> : null}
    </View>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <MessageState emoji="⚠️" title="Algo deu errado" hint={message} actionLabel="Tentar novamente" onAction={onRetry} />
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  return (
    <View
      style={styles.progressTrack}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
    >
      <View style={[styles.progressFill, { width: `${pct}%` }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 18, paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  buttonLabel: { fontSize: 16, fontWeight: '700' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  state: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 },
  stateEmoji: { fontSize: 44 },
  stateTitle: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  stateHint: { fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  progressTrack: { height: 8, borderRadius: 999, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999, backgroundColor: colors.accent },
})
