import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { invoiceTotals, isBlankItem, lineTotal, type Invoice, type InvoiceItem } from '../domain/invoice';
import { formatRupees } from '../domain/money';
import { suggestItems } from '../domain/office';
import { Button } from '../kit/components/Button';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { Trash } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { NumberField } from './NumberField';
import { useOpenCount } from './useOpenCount';

type Props = {
  open: boolean;
  /** The invoice this line belongs to, for the total. */
  invoice: Invoice;
  /** All invoices, for names and prices that were used before. */
  invoices: Invoice[];
  /** Which line to change. null: a new one. */
  index: number | null;
  onClose: () => void;
  onSave: (item: InvoiceItem) => void;
  onDelete: (index: number) => void;
};

export function ItemForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, invoice, invoices, index, onClose, onSave, onDelete }: Props) {
  const { colors } = useTheme();
  const old = index === null ? undefined : invoice.items[index];
  const [item, setItem] = useState<InvoiceItem>(old ?? { name: '', quantity: 1, price: 0 });
  const [picked, setPicked] = useState(0);
  const [tried, setTried] = useState(false);
  const saved = useRef(false);
  const change = (part: Partial<InvoiceItem>) => setItem({ ...item, ...part });

  const items = index === null ? [...invoice.items, item] : invoice.items.map((other, place) => (place === index ? item : other));
  const suggestions = suggestItems(invoices, item.name);

  function save() {
    if (isBlankItem(item)) return setTried(true);
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave({ ...item, name: item.name.trim() });
  }

  return (
    <Sheet open={open} title={old ? 'Change the item' : 'New item'} onClose={onClose} footer={<Button label="Save the item" onPress={save} />}>
      <Field label="Item" placeholder="Menu cards" value={item.name} onChangeText={(name) => change({ name })} error={tried && isBlankItem(item) ? 'Please write a name or a price.' : null} />
      {suggestions.length ? (
        <Chips
          label="Used before"
          options={suggestions.map(({ name, price }) => ({ value: name, label: `${name}, ${formatRupees(price)}` }))}
          value={null}
          onChange={(name) => {
            change({ name, price: suggestions.find((other) => other.name === name)!.price });
            setPicked(picked + 1);
          }}
        />
      ) : null}
      <View style={styles.row}>
        <NumberField label="Quantity" value={item.quantity} onChange={(quantity) => change({ quantity })} style={{ flex: 1 }} />
        <NumberField key={picked} label="Price for one" prefix="Rs" value={item.price} onChange={(price) => change({ price })} style={{ flex: 1.4 }} />
      </View>
      <View style={[styles.sums, { backgroundColor: colors.linkSoft }]}>
        <View style={{ flex: 1 }}>
          <Text variant="small" mute>This item</Text>
          <Text testID="line-total" variant="strong">{formatRupees(lineTotal(item))}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="small" mute>Invoice total</Text>
          <Text testID="live-total" variant="strong">{formatRupees(invoiceTotals({ ...invoice, items }).total)}</Text>
        </View>
      </View>
      {old ? <Button kind="danger" icon={Trash} label="Remove this item" onPress={() => onDelete(index!)} /> : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s },
  sums: { flexDirection: 'row', borderRadius: radius.m, padding: space.m, gap: space.m },
});
