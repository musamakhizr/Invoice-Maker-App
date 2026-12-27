import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/invoiceRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { invoiceTotals, type Invoice, type InvoiceItem } from '../domain/invoice';
import { formatRupees } from '../domain/money';
import { invoiceHtml } from '../pdf/invoiceHtml';
import { savePdf } from '../pdf/savePdf';
import { colors, radius } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';

type Props = { invoiceId: number; onShowAll: () => void };

export function InvoiceEditor({ invoiceId, onShowAll }: Props) {
  const db = useSQLiteContext();
  const { enqueue, problem } = useWriteQueue();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [pdfProblem, setPdfProblem] = useState<string | null>(null);

  useEffect(() => {
    enqueue(async () => setInvoice(await repository.loadInvoice(db, invoiceId)));
  }, [db, enqueue, invoiceId]);

  if (!invoice) return <Screen problem={problem}>{null}</Screen>;

  // The screen changes at once and the database follows, so typing never waits.
  function changeDetails(change: Partial<Omit<Invoice, 'id' | 'items'>>) {
    const next = { ...invoice!, ...change };
    setInvoice(next);
    enqueue(() => repository.saveInvoiceDetails(db, next));
  }

  function changeItem(item: InvoiceItem) {
    setInvoice({ ...invoice!, items: invoice!.items.map((old) => (old.id === item.id ? item : old)) });
    enqueue(() => repository.saveItem(db, item));
  }

  function addItem() {
    enqueue(async () => {
      const item = await repository.addItem(db, invoiceId);
      setInvoice((current) => current && { ...current, items: [...current.items, item] });
    });
  }

  function removeItem(id: number) {
    setInvoice({ ...invoice!, items: invoice!.items.filter((item) => item.id !== id) });
    enqueue(() => repository.removeItem(db, id));
  }

  function showAll() {
    // Through the queue, so the list is read after the last change is saved.
    enqueue(async () => onShowAll());
  }

  async function makePdf() {
    setPdfProblem(null);
    try {
      await savePdf(invoiceHtml(invoice!));
    } catch (error) {
      console.error(error);
      setPdfProblem('The PDF could not be made. Please try again.');
    }
  }

  const { subtotal, discountAmount, total } = invoiceTotals(invoice);

  return (
    <Screen problem={problem ?? pdfProblem}>
      <View style={styles.between}>
        <Text variant="title" accessibilityRole="header">Invoice maker</Text>
        <Button label="All invoices" kind="link" small onPress={showAll} />
      </View>

      <Card style={styles.paper}>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text variant="small">From</Text>
            <Field label="Your business" placeholder="Your business" value={invoice.sender} onChangeText={(sender) => changeDetails({ sender })} />
          </View>
          <View style={{ width: 84 }}>
            <Text variant="small">No.</Text>
            <NumberField
              label="Invoice number"
              keyboardType="number-pad"
              style={styles.number}
              value={invoice.number}
              onChange={(number) => changeDetails({ number: Math.floor(number) })}
            />
          </View>
        </View>
        <View>
          <Text variant="small">Bill to</Text>
          <Field label="Client" placeholder="Client" value={invoice.client} onChangeText={(client) => changeDetails({ client })} />
        </View>

        <Text variant="heading" style={{ marginTop: 8 }}>Items</Text>
        <View style={styles.row}>
          <Text variant="small" style={styles.grow}>Name</Text>
          <Text variant="small" style={[styles.quantity, styles.number]}>Qty</Text>
          <Text variant="small" style={[styles.price, styles.number]}>Price</Text>
          <View style={styles.remove} />
        </View>
        {invoice.items.map((item, index) => (
          <View key={item.id} style={styles.row}>
            <Field
              label={`Item ${index + 1} name`}
              placeholder="Item"
              style={[styles.grow, { paddingHorizontal: 9 }]}
              value={item.name}
              onChangeText={(name) => changeItem({ ...item, name })}
            />
            <NumberField
              label={`Item ${index + 1} quantity`}
              style={[styles.quantity, styles.number]}
              value={item.quantity}
              onChange={(quantity) => changeItem({ ...item, quantity })}
            />
            <NumberField
              label={`Item ${index + 1} price`}
              style={[styles.price, styles.number]}
              value={item.price}
              onChange={(price) => changeItem({ ...item, price })}
            />
            <Button
              label="×"
              kind="link"
              small
              style={styles.remove}
              accessibilityLabel={`Remove item ${index + 1}`}
              onPress={() => removeItem(item.id)}
            />
          </View>
        ))}
        <Button label="+ Add item" kind="link" small style={{ alignSelf: 'flex-start' }} onPress={addItem} />

        <View style={styles.between}>
          <Text variant="small">Discount %</Text>
          <NumberField
            label="Discount percent"
            style={[{ width: 84 }, styles.number]}
            value={invoice.discount}
            onChange={(discount) => changeDetails({ discount })}
          />
        </View>
        {discountAmount > 0 ? (
          <View style={{ gap: 4 }}>
            <View style={styles.between}>
              <Text variant="small">Before discount</Text>
              <Text variant="small">{formatRupees(subtotal)}</Text>
            </View>
            <View style={styles.between}>
              <Text variant="small">Discount</Text>
              <Text variant="small">{formatRupees(-discountAmount)}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.total}>
          <Text variant="small" style={{ color: '#b9bdf0' }}>Total</Text>
          <Text testID="total" variant="huge" adjustsFontSizeToFit numberOfLines={1} style={styles.totalAmount}>
            {formatRupees(total)}
          </Text>
        </View>
      </Card>

      <Button label="Save as PDF" onPress={makePdf} />
      <ConfirmButton
        label="Delete this invoice"
        confirmLabel="Tap again to delete it"
        onConfirm={() =>
          enqueue(async () => {
            await repository.deleteInvoice(db, invoiceId);
            onShowAll();
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  grow: { flex: 1 },
  number: { textAlign: 'center', paddingHorizontal: 4 },
  quantity: { width: 52 },
  price: { width: 68 },
  remove: { width: 24 },
  paper: { gap: 10, boxShadow: '0 14px 40px rgba(59,59,245,0.15)' },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.ink,
    borderRadius: radius.control + 4,
    padding: 16,
    marginTop: 6,
  },
  totalAmount: { flexShrink: 1, color: '#fff', fontSize: 34, lineHeight: 40 },
});
