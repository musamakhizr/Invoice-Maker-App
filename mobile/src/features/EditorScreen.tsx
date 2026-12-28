import { useLocalSearchParams, useRouter } from 'expo-router';
import FileText from 'lucide-react-native/icons/file-text';
import Hash from 'lucide-react-native/icons/hash';
import Percent from 'lucide-react-native/icons/percent';
import Store from 'lucide-react-native/icons/store';
import UserPlus from 'lucide-react-native/icons/user-plus';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/invoiceRepository';
import { formatInvoiceNumber, invoiceProblem, invoiceTotals, isBlankInvoice, lineTotal, type Invoice } from '../domain/invoice';
import { formatNumber, formatRupees } from '../domain/money';
import { daysBetween } from '../domain/office';
import { Button } from '../kit/components/Button';
import { DateField } from '../kit/components/Calendar';
import { Card, Notice } from '../kit/components/Card';
import { Chips } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { Avatar, Divider, IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Check, Plus } from '../kit/icons';
import { shiftDays, type Day } from '../kit/logic/calendar';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { BusinessForm } from './BusinessForm';
import { ClientForm } from './ClientForm';
import { DetailsForm } from './DetailsForm';
import { ItemForm } from './ItemForm';
import { PercentForm } from './PercentForm';
import { useBack } from './useBack';
import { useOffice } from './useOffice';

const TERMS = [
  { value: 0, label: 'No due day' },
  { value: 7, label: '7 days' },
  { value: 14, label: '14 days' },
  { value: 30, label: '30 days' },
];
/** So long the app waits for the next change before it saves. */
const PAUSE_MS = 300;

export function EditorScreen() {
  const back = useBack();
  const { invoices } = useOffice();
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const [invoice] = useState(() => invoices.find((other) => String(other.id) === id));
  if (!invoice) {
    return (
      <Screen title="Invoice" onBack={back}>
        <EmptyState icon={FileText} title="This invoice is gone" text="It was deleted, or the link is old." action={{ label: 'All invoices', onPress: back }} />
      </Screen>
    );
  }
  return <Editor start={invoice} fresh={fresh === '1'} />;
}

/** Everything changed here is saved by itself, so a call in between or an empty battery costs nothing. */
function useAutosave(start: Invoice, fresh: boolean) {
  const { change } = useOffice();
  const [invoice, setInvoice] = useState(start);
  const latest = useRef(start);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function flush() {
    if (!timer.current) return true;
    clearTimeout(timer.current);
    timer.current = undefined;
    const next = latest.current;
    return change((db) => repository.saveInvoice(db, next));
  }

  function edit(part: Partial<Invoice>) {
    latest.current = { ...latest.current, ...part };
    setInvoice(latest.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), PAUSE_MS);
  }

  const leave = useRef<() => void>(undefined);
  useEffect(() => {
    leave.current = () => {
      if (fresh && isBlankInvoice(latest.current)) {
        clearTimeout(timer.current);
        void change((db) => repository.removeInvoice(db, start.id));
      } else {
        void flush();
      }
    };
  });
  useEffect(() => () => leave.current?.(), []);

  return { invoice, edit, flush };
}

function Editor({ start, fresh }: { start: Invoice; fresh: boolean }) {
  const router = useRouter();
  const back = useBack();
  const toast = useToast();
  const { colors } = useTheme();
  const { invoices, clients, business, today, change } = useOffice();
  const { invoice, edit, flush } = useAutosave(start, fresh);
  const [sheet, setSheet] = useState<'client' | 'item' | 'percent' | 'details' | 'business' | null>(null);
  const [line, setLine] = useState<number | null>(null);
  const [tried, setTried] = useState(false);

  const { subtotal, discountAmount, taxAmount, total } = invoiceTotals(invoice);
  const found = invoiceProblem(invoice);
  const problem = tried ? found : null;
  const client = clients.find((other) => other.id === invoice.clientId);
  const terms = invoice.dueOn ? daysBetween(invoice.issuedOn, invoice.dueOn) : 0;
  const close = () => setSheet(null);

  function openItem(index: number | null) {
    setLine(index);
    setSheet('item');
  }

  function removeItem(index: number) {
    close();
    const removed = invoice.items[index];
    if (!removed) return;
    edit({ items: invoice.items.filter((_, place) => place !== index) });
    toast({
      text: `${removed.name || 'The item'} is removed.`,
      action: { label: 'Undo', onPress: () => putBack.current(index, removed) },
    });
  }
  // The person may have changed other lines before "Undo", so it works on the newest ones.
  const putBack = useRef<(index: number, item: Invoice['items'][number]) => void>(() => undefined);
  useEffect(() => {
    putBack.current = (index, item) => edit({ items: [...invoice.items.slice(0, index), item, ...invoice.items.slice(index)] });
  });

  /** The due day keeps its distance when the day of the invoice moves. */
  function moveTo(issuedOn: Day) {
    edit({ issuedOn, dueOn: invoice.dueOn && shiftDays(issuedOn, terms) });
  }

  async function finish() {
    if (found) {
      setTried(true);
      toast({ tone: 'bad', text: found.text });
      return;
    }
    if (!(await flush())) return;
    if (fresh) router.replace(`/invoice/${invoice.id}`);
    else back();
  }

  return (
    <>
      <Screen
        title={fresh ? 'New invoice' : 'Change invoice'}
        subtitle={`No. ${formatInvoiceNumber(invoice.number)}, saves by itself`}
        onBack={back}
        hero={
          <View>
            <Text testID="total" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(total)}</Text>
            {discountAmount || taxAmount ? (
              <Text testID="sums" variant="small" color={colors.onHeroMute}>
                {[formatRupees(subtotal), discountAmount ? `less ${formatRupees(discountAmount)} discount` : '', taxAmount ? `plus ${formatRupees(taxAmount)} tax` : ''].filter(Boolean).join(', ')}
              </Text>
            ) : null}
          </View>
        }
      >
        <Card title="Bill to">
          <ListRow
            leading={invoice.client ? <Avatar name={invoice.client} /> : <IconTile icon={UserPlus} />}
            title={invoice.client || 'Choose a client'}
            detail={invoice.client ? invoice.clientDetails.replace(/\n/g, ', ') || 'No address yet' : 'A saved one, or a new one'}
            arrow
            accessibilityLabel="Choose the client"
            onPress={() => setSheet('client')}
          />
          {problem?.field === 'client' ? <Notice tone="bad">{problem.text}</Notice> : null}
        </Card>

        <Card title="Items">
          {invoice.items.map((item, index) => (
            <View key={index} testID="item" style={{ gap: space.m }}>
              {index ? <Divider /> : null}
              <ListRow
                title={item.name || 'Item'}
                detail={`${formatNumber(item.quantity)} × Rs ${formatNumber(item.price)}`}
                value={formatRupees(lineTotal(item))}
                arrow
                accessibilityLabel={`Change ${item.name || 'item'}, line ${index + 1}`}
                onPress={() => openItem(index)}
              />
            </View>
          ))}
          <Button kind="quiet" icon={Plus} label="Add an item" onPress={() => openItem(null)} />
          {problem?.field === 'items' ? <Notice tone="bad">{problem.text}</Notice> : null}
          <Divider />
          <ListRow
            leading={<IconTile icon={Percent} />}
            title="Discount and tax"
            detail={[invoice.discount ? `${formatNumber(invoice.discount)}% discount` : '', invoice.tax ? `${formatNumber(invoice.tax)}% tax` : ''].filter(Boolean).join(', ') || 'None'}
            arrow
            accessibilityLabel="Change discount and tax"
            onPress={() => setSheet('percent')}
          />
        </Card>

        <Card title="Number and days">
          <ListRow
            leading={<IconTile icon={Hash} />}
            title={`Invoice ${formatInvoiceNumber(invoice.number)}`}
            detail={invoice.note || 'Add a note for the client'}
            arrow
            accessibilityLabel="Change the number and the note"
            onPress={() => setSheet('details')}
          />
          <DateField label="Date" value={invoice.issuedOn} today={today} onChange={moveTo} />
          <View style={{ gap: space.s }}>
            <Text variant="small" mute>Time to pay</Text>
            <Chips label="Time to pay" options={TERMS} value={TERMS.some(({ value }) => value === terms) ? terms : null} onChange={(days) => edit({ dueOn: days ? shiftDays(invoice.issuedOn, days) : null })} />
          </View>
          {invoice.dueOn ? <DateField label="Due on" value={invoice.dueOn} today={today} min={invoice.issuedOn} onChange={(dueOn) => edit({ dueOn })} /> : null}
        </Card>

        <Card title="From">
          <ListRow
            leading={<IconTile icon={Store} />}
            title={invoice.sender || 'Add your business'}
            detail={invoice.sender ? invoice.senderDetails.replace(/\n/g, ', ') || 'No address yet' : 'You write it only once'}
            arrow
            accessibilityLabel="Change your business"
            onPress={() => setSheet('business')}
          />
        </Card>

        <Button icon={Check} label="Show the invoice" onPress={finish} />
      </Screen>

      <ClientForm
        open={sheet === 'client'}
        title="Bill to"
        choose
        clients={clients}
        start={{ name: invoice.client, details: invoice.clientDetails, phone: client?.phone ?? '' }}
        onClose={close}
        onSave={(draft) => {
          close();
          void change(async (db) => {
            const saved = await repository.saveClientByName(db, draft);
            edit({ clientId: saved.id, client: saved.name, clientDetails: saved.details });
          });
        }}
      />
      <ItemForm
        open={sheet === 'item'}
        invoice={invoice}
        invoices={invoices}
        index={line}
        onClose={close}
        onDelete={removeItem}
        onSave={(item) => {
          close();
          edit({ items: line === null ? [...invoice.items, item] : invoice.items.map((other, index) => (index === line ? item : other)) });
        }}
      />
      <PercentForm
        open={sheet === 'percent'}
        invoice={invoice}
        onClose={close}
        onSave={(percents) => {
          close();
          edit(percents);
        }}
      />
      <DetailsForm
        open={sheet === 'details'}
        invoice={invoice}
        invoices={invoices}
        onClose={close}
        onSave={(details) => {
          close();
          edit(details);
        }}
      />
      <BusinessForm
        open={sheet === 'business'}
        business={{ ...business, name: invoice.sender || business.name, details: invoice.senderDetails || business.details, payment: invoice.payment || business.payment }}
        onClose={close}
        onSave={(next) => {
          close();
          edit({ sender: next.name, senderDetails: next.details, payment: next.payment });
          void change((db) => repository.saveBusiness(db, next));
        }}
      />
    </>
  );
}
