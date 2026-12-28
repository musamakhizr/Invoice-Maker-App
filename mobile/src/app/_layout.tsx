import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import FileText from 'lucide-react-native/icons/file-text';
import Send from 'lucide-react-native/icons/send';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { ShieldCheck } from '../kit/icons';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: FileText, title: 'An invoice in minutes', text: 'Choose a client, add what you sold, and the app does the sums.' },
  { icon: Send, title: 'Send it, get paid', text: 'Share a clean PDF, and see at once which invoices are late.' },
  { icon: ShieldCheck, title: 'Your business stays yours', text: 'No account and no server. All invoices stay on your phone.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the invoices of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.onlyExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
