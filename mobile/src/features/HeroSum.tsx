import { StyleSheet, View } from 'react-native';

import { formatRupees } from '../domain/money';
import { Text } from '../kit/components/Text';
import type { LucideIcon } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';

/** One of two sums next to each other on the coloured area. */
export function HeroSum({ icon: Icon, label, amount, testID }: { icon: LucideIcon; label: string; amount: number; testID: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.sum, { backgroundColor: colors.heroSoft }]}>
      <View style={styles.label}>
        <Icon size={16} color={colors.onHeroMute} strokeWidth={2.6} />
        <Text variant="small" color={colors.onHeroMute}>{label}</Text>
      </View>
      <Text testID={testID} variant="heading" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sum: { flex: 1, borderRadius: radius.l, padding: space.m, gap: space.xs },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
