import { useRouter } from 'expo-router';
import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import FileText from 'lucide-react-native/icons/file-text';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatInvoiceNumber } from '../domain/invoice';
import { formatRupees, shortAmount } from '../domain/money';
import { describeState, incomeByClient, monthsUpTo } from '../domain/office';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { Avatar, Badge, ListRow } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { ChevronLeft, ChevronRight } from '../kit/icons';
import { monthTitle, shiftMonth } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { HeroSum } from './HeroSum';
import { useOffice } from './useOffice';

const MONTHS = 6;

export function OverviewScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { bills, today } = useOffice();
  const [month, setMonth] = useState(shiftMonth(today, 0));

  const finished = bills.filter(({ state }) => state !== 'unfinished');
  if (!finished.length) {
    return (
      <Screen title="Overview">
        <EmptyState icon={ChartColumn} title="No numbers yet" text="After the first invoice you see here what you billed and what came in." action={{ label: 'Go to the invoices', onPress: () => router.navigate('/') }} />
      </Screen>
    );
  }

  const days = finished.map(({ invoice }) => invoice.issuedOn);
  const first = shiftMonth(days.reduce((a, b) => (a < b ? a : b)), 0);
  const last = shiftMonth([...days, today].reduce((a, b) => (a > b ? a : b)), 0);
  const months = monthsUpTo(bills, month, MONTHS);
  const shown = months.at(-1)!;
  const late = finished.filter(({ state }) => state === 'late').sort((a, b) => a.invoice.dueOn!.localeCompare(b.invoice.dueOn!));
  const income = incomeByClient(finished);
  const billed = finished.reduce((sum, { total }) => sum + total, 0);

  return (
    <Screen
      title="Overview"
      hero={
        <View style={{ gap: space.m }}>
          <View style={styles.month}>
            <IconButton icon={ChevronLeft} label="Earlier month" on="hero" disabled={month <= first} onPress={() => setMonth(shiftMonth(month, -1))} />
            <Text variant="strong" color={colors.onHero} accessibilityLiveRegion="polite" style={styles.monthName}>{monthTitle(month)}</Text>
            <IconButton icon={ChevronRight} label="Later month" on="hero" disabled={month >= last} onPress={() => setMonth(shiftMonth(month, 1))} />
          </View>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <HeroSum testID="month-billed" icon={FileText} label="Billed" amount={shown.billed} />
            <HeroSum testID="month-received" icon={ArrowDownLeft} label="Came in" amount={shown.received} />
          </View>
        </View>
      }
    >
      <Card title="Billed in each month">
        <BarChart label="Billed in each month" format={shortAmount} bars={months.map((item) => ({ label: monthTitle(item.month).slice(0, 3), value: item.billed, strong: item.month === month }))} />
      </Card>

      {late.length ? (
        <Card title="Late invoices">
          {late.map((bill) => (
            <ListRow
              key={bill.invoice.id}
              leading={<Avatar name={bill.invoice.client} />}
              title={bill.invoice.client}
              detail={`No. ${formatInvoiceNumber(bill.invoice.number)}`}
              value={formatRupees(bill.total)}
              below={<Badge tone="bad" label={describeState(bill, today)} />}
              accessibilityLabel={`Open late invoice ${formatInvoiceNumber(bill.invoice.number)}`}
              onPress={() => router.push(`/invoice/${bill.invoice.id}`)}
            />
          ))}
        </Card>
      ) : null}

      <Card title="Your clients" style={{ gap: space.l }}>
        <Text variant="small" mute>{`Of ${formatRupees(billed)} billed so far`}</Text>
        {income.map(({ label, value }) => (
          <View key={label} style={{ gap: 6 }}>
            <View style={styles.line}>
              <Text variant="strong" numberOfLines={1} style={{ flex: 1 }}>{label}</Text>
              <Text variant="small" mute>{`${formatRupees(value)}, ${billed ? Math.round((value / billed) * 100) : 0}%`}</Text>
            </View>
            <Meter label={`Part of ${label}`} value={value} limit={billed} color={colors.link} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', alignItems: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  monthName: { flex: 1, textAlign: 'center' },
});
