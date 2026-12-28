import { StyleSheet, View } from 'react-native';

import { formatInvoiceNumber, invoiceTotals, isBlankItem, lineTotal, type Invoice } from '../domain/invoice';
import { formatNumber, formatRupees } from '../domain/money';
import { dayTitle } from '../kit/logic/calendar';
import { Text } from '../kit/components/Text';
import { radius, space } from '../kit/theme/tokens';
import { PAPER } from '../pdf/paper';

/** The invoice as the client sees it, close to the PDF. */
export function InvoicePaper({ invoice }: { invoice: Invoice }) {
  const { subtotal, discountAmount, taxAmount, total } = invoiceTotals(invoice);
  return (
    <View testID="paper" style={styles.paper}>
      <View style={styles.band} />
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text variant="heading" color={PAPER.ink}>{invoice.sender || 'Your business'}</Text>
          {invoice.senderDetails ? <Text variant="tiny" color={PAPER.mute}>{invoice.senderDetails}</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="heading" color={PAPER.accent}>Invoice</Text>
          <Text variant="tiny" color={PAPER.mute}>{`No. ${formatInvoiceNumber(invoice.number)}`}</Text>
          {invoice.paidOn ? <Text variant="tiny" color={PAPER.paid} style={styles.stamp}>PAID</Text> : null}
        </View>
      </View>

      <View style={styles.facts}>
        <View style={{ flex: 1 }}>
          <Text variant="tiny" color={PAPER.mute}>Bill to</Text>
          <Text variant="strong" color={PAPER.ink}>{invoice.client}</Text>
          {invoice.clientDetails ? <Text variant="tiny" color={PAPER.mute}>{invoice.clientDetails}</Text> : null}
        </View>
        <View style={{ gap: space.xs }}>
          <Fact label="Date" value={dayTitle(invoice.issuedOn)} />
          {invoice.dueOn ? <Fact label="Due on" value={dayTitle(invoice.dueOn)} /> : null}
        </View>
      </View>

      <View>
        {invoice.items.filter((item) => !isBlankItem(item)).map((item, index) => (
          <View key={index} style={[styles.line, index > 0 && styles.border]}>
            <View style={{ flex: 1 }}>
              <Text variant="small" color={PAPER.ink}>{item.name || 'Item'}</Text>
              <Text variant="tiny" color={PAPER.mute}>{`${formatNumber(item.quantity)} × ${formatNumber(item.price)}`}</Text>
            </View>
            <Text variant="small" color={PAPER.ink}>{formatRupees(lineTotal(item))}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: space.xs }}>
        {discountAmount || taxAmount ? <Sum label="Subtotal" value={formatRupees(subtotal)} /> : null}
        {discountAmount ? <Sum label={`Discount ${Math.min(100, invoice.discount)}%`} value={formatRupees(-discountAmount)} /> : null}
        {taxAmount ? <Sum label={`Tax ${Math.min(100, invoice.tax)}%`} value={formatRupees(taxAmount)} /> : null}
        <View style={styles.total}>
          <Text variant="strong" color={PAPER.back}>Total</Text>
          <Text variant="heading" color={PAPER.back}>{formatRupees(total)}</Text>
        </View>
      </View>

      {invoice.payment ? <Block label="How to pay" text={invoice.payment} /> : null}
      {invoice.note ? <Block label="Note" text={invoice.note} /> : null}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text variant="tiny" color={PAPER.mute}>{label}</Text>
      <Text variant="small" color={PAPER.ink}>{value}</Text>
    </View>
  );
}

function Sum({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.sum}>
      <Text variant="small" color={PAPER.mute}>{label}</Text>
      <Text variant="small" color={PAPER.ink}>{value}</Text>
    </View>
  );
}

function Block({ label, text }: { label: string; text: string }) {
  return (
    <View>
      <Text variant="tiny" color={PAPER.mute}>{label}</Text>
      <Text variant="small" color={PAPER.ink}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: PAPER.back, borderRadius: radius.s, padding: space.l, paddingTop: space.xl, gap: space.l, overflow: 'hidden', boxShadow: '0 10px 30px rgba(20, 23, 58, 0.14)' },
  band: { position: 'absolute', left: 0, right: 0, top: 0, height: 6, backgroundColor: PAPER.accent },
  head: { flexDirection: 'row', gap: space.m },
  stamp: { marginTop: 6, borderWidth: 2, borderColor: PAPER.paid, borderRadius: 6, paddingHorizontal: space.s, letterSpacing: 1.5, transform: [{ rotate: '-6deg' }] },
  facts: { flexDirection: 'row', gap: space.m, backgroundColor: PAPER.soft, borderRadius: radius.s, padding: space.m },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s },
  border: { borderTopWidth: 1, borderTopColor: PAPER.line },
  sum: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.m },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: PAPER.accent, borderRadius: radius.s, paddingHorizontal: space.m, paddingVertical: space.s, marginTop: space.xs },
});
