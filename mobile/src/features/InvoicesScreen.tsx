import FileText from 'lucide-react-native/icons/file-text';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatRupees } from '../domain/money';
import { filterBills, openSums, type Filter } from '../domain/office';
import { Segments } from '../kit/components/Choices';
import { SearchField } from '../kit/components/Field';
import { Press } from '../kit/components/Press';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { CircleAlert, Plus, Search } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { BillCard } from './BillCard';
import { useNewInvoice, useOffice } from './useOffice';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'late', label: 'Late' },
  { value: 'paid', label: 'Paid' },
];
const NOTHING: Record<Filter, string> = {
  all: '',
  open: 'Every invoice is paid.',
  late: 'No invoice is past its due day.',
  paid: 'Invoices you mark as paid appear here.',
};
/** With fewer invoices a search field is only in the way. */
const SEARCH_FROM = 6;

export function InvoicesScreen() {
  const { colors } = useTheme();
  const { bills, today } = useOffice();
  const create = useNewInvoice();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const { open, late, count } = openSums(bills);

  return (
    <Screen
      title="Invoices"
      hero={
        <View style={{ gap: space.xs }}>
          <Text color={colors.onHeroMute}>Still to come in</Text>
          <Text testID="open-sum" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(open)}</Text>
          {bills.length ? (
            <View style={styles.facts}>
              <View style={[styles.fact, { backgroundColor: colors.heroSoft }]}>
                <Text variant="small" color={colors.onHero}>{count === 1 ? '1 open invoice' : `${count} open invoices`}</Text>
              </View>
              {late ? (
                <Press accessibilityLabel="Show what is late" hitSlop={6} onPress={() => setFilter('late')} style={[styles.fact, { backgroundColor: colors.onHero }]}>
                  <CircleAlert size={15} color={colors.hero} strokeWidth={2.6} />
                  <Text testID="late-sum" variant="small" color={colors.hero}>{`${formatRupees(late)} late`}</Text>
                </Press>
              ) : null}
            </View>
          ) : null}
        </View>
      }
      fab={bills.length ? { label: 'New invoice', icon: Plus, onPress: () => void create() } : undefined}
      list={{
        data: filterBills(bills, filter, search),
        keyOf: ({ invoice }) => String(invoice.id),
        renderItem: ({ item }) => <BillCard bill={item} today={today} />,
        empty: bills.length ? (
          <EmptyState icon={search ? Search : FileText} title="Nothing here" text={search ? 'No client, number or item fits these words.' : NOTHING[filter]} />
        ) : (
          <EmptyState icon={FileText} title="No invoices yet" text="Make the first one. You need a client and what you sold." action={{ label: 'Make the first invoice', onPress: () => void create() }} />
        ),
      }}
    >
      {bills.length ? <Segments label="Show" options={FILTERS} value={filter} onChange={setFilter} /> : null}
      {bills.length >= SEARCH_FROM || search ? <SearchField label="Search a client, number or item" value={search} onChange={setSearch} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, marginTop: space.xs },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.full, paddingHorizontal: space.m, paddingVertical: 6 },
});
