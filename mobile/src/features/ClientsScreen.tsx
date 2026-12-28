import { useRouter } from 'expo-router';
import Users from 'lucide-react-native/icons/users';
import { useMemo, useState } from 'react';

import * as repository from '../data/invoiceRepository';
import { formatRupees } from '../domain/money';
import { clientSums, searchClients } from '../domain/office';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { SearchField } from '../kit/components/Field';
import { Avatar, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Search } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { ClientForm } from './ClientForm';
import { useOffice } from './useOffice';

const SEARCH_FROM = 6;

export function ClientsScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { clients, bills, change } = useOffice();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const items = useMemo(() => clientSums(clients, bills), [clients, bills]);
  const owing = items.filter(({ open }) => open > 0).length;

  return (
    <>
      <Screen
        title="Clients"
        subtitle={clients.length ? `${clients.length} saved, ${owing} with open invoices` : undefined}
        fab={clients.length ? { label: 'New client', icon: Plus, onPress: () => setAdding(true) } : undefined}
        list={{
          data: searchClients(items, search),
          keyOf: ({ client }) => String(client.id),
          renderItem: ({ item: { client, billed, open } }) => (
            <Card testID="client" accessibilityLabel={`Open ${client.name}`} onPress={() => router.push(`/client/${client.id}`)} style={{ paddingVertical: space.m }}>
              <ListRow
                leading={<Avatar name={client.name} />}
                title={client.name}
                detail={client.details.replace(/\n/g, ', ') || undefined}
                value={formatRupees(open || billed)}
                valueColor={open ? undefined : colors.mute}
                below={<Text variant="tiny" mute>{open ? 'open' : 'billed so far'}</Text>}
              />
            </Card>
          ),
          empty: clients.length ? (
            <EmptyState icon={Search} title="Nothing here" text="No client fits these words." />
          ) : (
            <EmptyState icon={Users} title="No clients yet" text="A client is saved with their first invoice. You can also add them here." action={{ label: 'Add a client', onPress: () => setAdding(true) }} />
          ),
        }}
      >
        {clients.length >= SEARCH_FROM || search ? <SearchField label="Search a client" value={search} onChange={setSearch} /> : null}
      </Screen>
      <ClientForm
        open={adding}
        title="New client"
        clients={clients}
        onClose={() => setAdding(false)}
        onSave={async (draft) => {
          setAdding(false);
          if (await change(async (db) => void (await repository.saveClientByName(db, draft)))) toast({ text: `${draft.name} is saved.` });
        }}
      />
    </>
  );
}
