import Store from 'lucide-react-native/icons/store';
import { useState } from 'react';

import { TABLES } from '../data/database';
import * as repository from '../data/invoiceRepository';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useData } from '../store';
import { BusinessForm } from './BusinessForm';

export function SettingsScreen() {
  const { data, change } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const { business } = data;
  return (
    <>
      <Screen title="Settings">
        <Card title="Your business">
          <ListRow leading={<IconTile icon={Store} />} title={business.name || 'No name yet'} detail={business.details.replace(/\n/g, ', ') || 'It stands on top of every invoice'} />
          <Text variant="small" mute>
            {`New invoices: ${business.days ? `${business.days} days to pay` : 'no due day'}${business.tax ? `, ${business.tax}% tax` : ''}. Invoices you already made keep what they say.`}
          </Text>
          <Button kind="quiet" label="Change your business" onPress={() => setEditing(true)} />
        </Card>
        <AppearanceCard />
        <DataCard tables={TABLES} change={change} />
        <AboutCard
          privacy="Your invoices and clients are saved only on this phone. The app has no account, no advertising and no tracking. An invoice leaves the phone only when you share the PDF or send a message yourself."
          help={[
            { question: 'How do I send an invoice?', answer: 'Open it and tap “PDF”. On a phone you choose the app: WhatsApp, email or files. In a browser the print window opens, where you save it as a PDF.' },
            { question: 'Is the PDF in the WhatsApp message?', answer: 'No. “WhatsApp” writes a short text. To send the PDF itself, tap “PDF” and choose WhatsApp there.' },
            { question: 'When is an invoice late?', answer: 'On the day after its due day, until you mark it as paid.' },
            { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
          ]}
        />
      </Screen>
      <BusinessForm
        open={editing}
        business={business}
        onClose={() => setEditing(false)}
        onSave={async (next) => {
          setEditing(false);
          if (await change((db) => repository.saveBusiness(db, next))) toast({ text: 'Your business is saved.' });
        }}
      />
    </>
  );
}
