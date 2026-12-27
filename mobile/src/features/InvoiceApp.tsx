import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';

import { createInvoice, latestInvoiceId } from '../data/invoiceRepository';
import { colors } from '../theme';
import { InvoiceEditor } from './InvoiceEditor';
import { InvoiceList } from './InvoiceList';

type Route = { name: 'loading' } | { name: 'list' } | { name: 'editor'; invoiceId: number };

/** The app has two screens. It opens on the latest invoice. */
export function InvoiceApp() {
  const db = useSQLiteContext();
  const [route, setRoute] = useState<Route>({ name: 'loading' });

  useEffect(() => {
    void latestInvoiceId(db).then((id) => setRoute(id === null ? { name: 'list' } : { name: 'editor', invoiceId: id }));
  }, [db]);

  useEffect(() => {
    if (route.name !== 'editor') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setRoute({ name: 'list' });
      return true;
    });
    return () => listener.remove();
  }, [route.name]);

  if (route.name === 'loading') return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  if (route.name === 'list') {
    return (
      <InvoiceList
        onOpen={(invoiceId) => setRoute({ name: 'editor', invoiceId })}
        onCreate={async () => setRoute({ name: 'editor', invoiceId: await createInvoice(db) })}
      />
    );
  }
  return <InvoiceEditor key={route.invoiceId} invoiceId={route.invoiceId} onShowAll={() => setRoute({ name: 'list' })} />;
}
