import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { invoiceTotals, type Invoice } from '../domain/invoice';
import { formatRupees } from '../domain/money';
import { Button } from '../kit/components/Button';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { NumberField } from './NumberField';
import { useOpenCount } from './useOpenCount';

type Percents = Pick<Invoice, 'discount' | 'tax'>;
type Props = { open: boolean; invoice: Invoice; onClose: () => void; onSave: (percents: Percents) => void };

export function PercentForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, invoice, onClose, onSave }: Props) {
  const { colors } = useTheme();
  const [percents, setPercents] = useState<Percents>({ discount: invoice.discount, tax: invoice.tax });
  const saved = useRef(false);

  function save() {
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave(percents);
  }

  return (
    <Sheet open={open} title="Discount and tax" onClose={onClose} footer={<Button label="Save discount and tax" onPress={save} />}>
      <View style={styles.row}>
        <NumberField label="Discount" suffix="%" value={percents.discount} onChange={(discount) => setPercents({ ...percents, discount })} style={{ flex: 1 }} />
        <NumberField label="Tax" suffix="%" value={percents.tax} onChange={(tax) => setPercents({ ...percents, tax })} style={{ flex: 1 }} />
      </View>
      <Text variant="small" mute>The tax is added after the discount.</Text>
      <View style={[styles.sum, { backgroundColor: colors.linkSoft }]}>
        <Text variant="small" mute>Invoice total</Text>
        <Text testID="live-total" variant="strong">{formatRupees(invoiceTotals({ ...invoice, ...percents }).total)}</Text>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.s },
  sum: { borderRadius: radius.m, padding: space.m },
});
