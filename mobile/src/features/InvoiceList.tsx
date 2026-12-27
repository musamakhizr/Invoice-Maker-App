import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { listInvoices, type InvoiceSummary } from '../data/invoiceRepository';
import { formatInvoiceNumber } from '../domain/invoice';
import { formatRupees } from '../domain/money';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';

type Props = { onOpen: (id: number) => void; onCreate: () => void };

export function InvoiceList({ onOpen, onCreate }: Props) {
  const db = useSQLiteContext();
  const [invoices, setInvoices] = useState<InvoiceSummary[] | null>(null);

  useEffect(() => {
    void listInvoices(db).then(setInvoices);
  }, [db]);

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">All invoices</Text>
      <Button label="+ New invoice" onPress={onCreate} />
      {invoices?.length === 0 ? (
        <Card>
          <Text>No invoices yet. Make your first one.</Text>
        </Card>
      ) : null}
      {invoices?.map((invoice) => (
        <Pressable
          key={invoice.id}
          accessibilityRole="button"
          accessibilityLabel={`Open invoice ${formatInvoiceNumber(invoice.number)}`}
          onPress={() => onOpen(invoice.id)}
        >
          <Card style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="strong" numberOfLines={1}>{invoice.client || 'No client yet'}</Text>
              <Text variant="small">No. {formatInvoiceNumber(invoice.number)}</Text>
            </View>
            <Text variant="heading">{formatRupees(invoice.total)}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12 } });
