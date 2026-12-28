import { useLocalSearchParams } from 'expo-router';
import FileText from 'lucide-react-native/icons/file-text';
import Pencil from 'lucide-react-native/icons/pencil';
import Users from 'lucide-react-native/icons/users';
import Wallet from 'lucide-react-native/icons/wallet';
import { useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/invoiceRepository';
import { clientSums } from '../domain/office';
import { Button, IconButton } from '../kit/components/Button';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Trash } from '../kit/icons';
import { space } from '../kit/theme/tokens';
import { BillCard } from './BillCard';
import { ClientForm } from './ClientForm';
import { HeroSum } from './HeroSum';
import { useBack } from './useBack';
import { useNewInvoice, useOffice } from './useOffice';

export function ClientScreen() {
  const back = useBack();
  const toast = useToast();
  const confirm = useConfirm();
  const create = useNewInvoice();
  const { clients, bills, today, change } = useOffice();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [editing, setEditing] = useState(false);

  const found = clientSums(clients, bills).find(({ client }) => String(client.id) === id);
  if (!found) {
    return (
      <Screen title="Client" onBack={back}>
        <EmptyState icon={Users} title="This client is gone" text="They were deleted, or the link is old." action={{ label: 'All clients', onPress: back }} />
      </Screen>
    );
  }
  const { client, billed, open, bills: own } = found;

  async function remove() {
    if (!(await confirm({ title: `Delete ${client.name}?`, text: 'Their invoices stay, with the name on them.', confirm: 'Delete', danger: true }))) return;
    back();
    if (await change((db) => repository.removeClient(db, client.id))) toast({ text: `${client.name} is deleted.` });
  }

  return (
    <>
      <Screen
        title={client.name}
        subtitle={[client.details.replace(/\n/g, ', '), client.phone].filter(Boolean).join(', ') || undefined}
        onBack={back}
        actions={
          <>
            <IconButton icon={Pencil} label="Change the client" on="hero" onPress={() => setEditing(true)} />
            <IconButton icon={Trash} label="Delete this client" on="hero" onPress={remove} />
          </>
        }
        hero={
          <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}>
            <HeroSum testID="client-open" icon={Wallet} label="Still open" amount={open} />
            <HeroSum testID="client-billed" icon={FileText} label="Billed so far" amount={billed} />
          </View>
        }
      >
        <Button icon={Plus} label="New invoice for them" onPress={() => void create({ client })} />
        {own.length ? (
          <View style={{ gap: space.s }}>
            <Text variant="heading" accessibilityRole="header">{own.length === 1 ? '1 invoice' : `${own.length} invoices`}</Text>
            {own.map((bill) => <BillCard key={bill.invoice.id} bill={bill} today={today} />)}
          </View>
        ) : (
          <EmptyState icon={FileText} title="No invoices yet" text="The next one starts with the name and address already filled in." />
        )}
      </Screen>
      <ClientForm
        open={editing}
        title="Change the client"
        clients={clients}
        start={client}
        own={client}
        onClose={() => setEditing(false)}
        onSave={async (draft) => {
          setEditing(false);
          if (await change((db) => repository.updateClient(db, { ...draft, id: client.id }))) toast({ text: `${draft.name} is saved.` });
        }}
      />
    </>
  );
}
