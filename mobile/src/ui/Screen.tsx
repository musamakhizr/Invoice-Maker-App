import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius } from '../theme';
import { Text } from './Text';

type Props = {
  children: ReactNode;
  /** Shown above everything when something could not be saved or loaded. */
  problem?: string | null;
};

export function Screen({ children, problem }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 28 }]}
        keyboardShouldPersistTaps="handled"
      >
        {problem ? (
          <View accessibilityRole="alert" style={styles.problem}>
            <Text variant="strong" style={{ color: '#fff' }}>{problem}</Text>
          </View>
        ) : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 18, gap: 14 },
  problem: { backgroundColor: '#b3261e', borderRadius: radius.control, padding: 14 },
});
