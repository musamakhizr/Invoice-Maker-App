import { useLocalSearchParams, useRouter } from 'expo-router';
import Copy from 'lucide-react-native/icons/copy';
import FileText from 'lucide-react-native/icons/file-text';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/invoiceRepository';
import { formatInvoiceNumber } from '../domain/invoice';
import { invoiceMessage, whatsappNumber } from '../domain/messages';
import { formatRupees } from '../domain/money';
import { Button, IconButton } from '../kit/components/Button';
import { DateField } from '../kit/components/Calendar';
import { Card } from '../kit/components/Card';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { IconTile } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Check, Trash, type LucideIcon } from '../kit/icons';
import type { Day } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { invoiceHtml } from '../pdf/invoiceHtml';
import { savePdf } from '../pdf/savePdf';
import { openWhatsApp } from '../whatsapp';
import { StateBadge } from './BillCard';
import { InvoicePaper } from './InvoicePaper';
import { useBack } from './useBack';
import { useNewInvoice, useOffice } from './useOffice';

export function InvoiceScreen() {
  const router = useRouter();
  const back = useBack();
  const toast = useToast();
  const confirm = useConfirm();
  const create = useNewInvoice();
  const { colors } = useTheme();
  const { bills, clients, today, change } = useOffice();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [printing, setPrinting] = useState(false);

  const bill = bills.find(({ invoice }) => String(invoice.id) === id);
  if (!bill) {
    return (
      <Screen title="Invoice" onBack={back}>
        <EmptyState icon={FileText} title="This invoice is gone" text="It was deleted, or the link is old." action={{ label: 'All invoices', onPress: back }} />
      </Screen>
    );
  }
  const { invoice, total, state } = bill;
  const number = formatInvoiceNumber(invoice.number);
  const edit = () => router.push(`/edit/${invoice.id}`);

  const pay = (paidOn: Day | null) => change((db) => repository.setPaid(db, invoice.id, paidOn));

  async function markPaid() {
    if (await pay(today)) toast({ text: `Invoice ${number} is paid.`, action: { label: 'Undo', onPress: () => void pay(null) } });
  }

  async function makePdf() {
    setPrinting(true);
    try {
      await savePdf(invoiceHtml(invoice), `Invoice-${number}`);
    } catch (error) {
      console.error(error);
      toast({ tone: 'bad', text: 'The PDF could not be made. Please try again.' });
    } finally {
      setPrinting(false);
    }
  }

  function write() {
    const phone = clients.find((client) => client.id === invoice.clientId)?.phone ?? '';
    openWhatsApp(invoiceMessage(bill!), whatsappNumber(phone)).catch(() => toast({ tone: 'bad', text: 'WhatsApp could not be opened.' }));
  }

  async function remove() {
    if (!(await confirm({ title: `Delete invoice ${number}?`, text: 'This cannot be undone.', confirm: 'Delete', danger: true }))) return;
    back();
    if (await change((db) => repository.removeInvoice(db, invoice.id))) toast({ text: `Invoice ${number} is deleted.` });
  }

  return (
    <Screen
      title={`Invoice ${number}`}
      subtitle={invoice.client || 'No client yet'}
      onBack={back}
      actions={
        <>
          <IconButton icon={Pencil} label="Change the invoice" on="hero" onPress={edit} />
          <IconButton icon={Trash} label="Delete this invoice" on="hero" onPress={remove} />
        </>
      }
      hero={
        <View style={styles.hero}>
          <Text testID="invoice-total" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ flexShrink: 1 }}>{formatRupees(total)}</Text>
          <StateBadge bill={bill} today={today} onHero />
        </View>
      }
    >
      {state === 'unfinished' ? <Button icon={Pencil} label="Finish the invoice" onPress={edit} /> : null}
      {state === 'open' || state === 'late' ? <Button icon={Check} label="Mark as paid" onPress={markPaid} /> : null}
      {state === 'unfinished' ? null : (
        <View style={styles.actions}>
          <Action icon={FileText} title="PDF" text="Save or send" label="Save as PDF" disabled={printing} onPress={makePdf} />
          <Action icon={MessageCircle} title="WhatsApp" text={state === 'late' ? 'Send a reminder' : 'Short message'} label="Write in WhatsApp" onPress={write} />
          <Action icon={Copy} title="Copy" text="Same again" label="Copy the invoice" onPress={() => void create({ copy: invoice })} />
        </View>
      )}
      <InvoicePaper invoice={invoice} />
      {invoice.paidOn ? (
        <Card title="Payment">
          <DateField label="Paid on" value={invoice.paidOn} today={today} max={today} onChange={(day) => void pay(day)} />
          <Button kind="quiet" label="It is not paid yet" onPress={() => void pay(null)} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Action({ icon, title, text, label, disabled, onPress }: { icon: LucideIcon; title: string; text: string; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Card accessibilityLabel={label} onPress={disabled ? () => undefined : onPress} style={styles.action}>
      <IconTile icon={icon} size={38} />
      <Text variant="strong" numberOfLines={1} style={{ fontSize: 14 }}>{title}</Text>
      <Text variant="tiny" mute style={{ textAlign: 'center' }}>{text}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.s },
  actions: { flexDirection: 'row', gap: space.s },
  action: { flex: 1, alignItems: 'center', gap: space.xs, paddingHorizontal: space.xs, paddingVertical: space.m },
});
