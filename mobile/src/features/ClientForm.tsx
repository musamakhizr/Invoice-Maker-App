import { useState } from 'react';

import type { ClientDraft } from '../data/invoiceRepository';
import { whatsappNumber } from '../domain/messages';
import { findClient, searchClients, type Client } from '../domain/office';
import { Button } from '../kit/components/Button';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { useOpenCount } from './useOpenCount';

const EMPTY: ClientDraft = { name: '', details: '', phone: '' };
const MOST = 5;

type Props = {
  open: boolean;
  title: string;
  clients: Client[];
  start?: ClientDraft;
  /** On an invoice: another name means another client, so the saved ones are offered. */
  choose?: boolean;
  /** The client that is being renamed. Its own name is not taken. */
  own?: Client;
  onClose: () => void;
  onSave: (client: ClientDraft) => void;
};

export function ClientForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, title, clients, start = EMPTY, choose, own, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<ClientDraft>(start);
  const [tried, setTried] = useState(false);
  const change = (part: Partial<ClientDraft>) => setDraft({ ...draft, ...part });

  const same = findClient(clients, draft.name);
  const taken = !choose && same && same.id !== own?.id;
  const nameProblem = !draft.name.trim() ? 'Please write a name.' : taken ? `${same.name} is already saved.` : null;
  const phoneProblem = draft.phone.trim() && !whatsappNumber(draft.phone) ? 'Please write it like 0300 0000000, or with + and the country.' : null;

  // While the name is still the first one, the person may want any other client.
  const text = draft.name === start.name ? '' : draft.name;
  const others = choose ? searchClients(clients.map((client) => ({ client })), text).filter(({ client }) => client.id !== same?.id).slice(0, MOST) : [];

  function save() {
    if (nameProblem || phoneProblem) return setTried(true);
    onSave({ name: same && choose ? same.name : draft.name.trim(), details: draft.details.trim(), phone: draft.phone.trim() });
  }

  return (
    <Sheet open={open} title={title} onClose={onClose} footer={<Button label={choose ? 'Use this client' : 'Save the client'} onPress={save} />}>
      {others.length ? (
        <Chips
          label="Saved clients"
          options={others.map(({ client }) => ({ value: client.id, label: client.name }))}
          value={null}
          onChange={(id) => {
            const { name, details, phone } = clients.find((client) => client.id === id)!;
            setDraft({ name, details, phone });
          }}
        />
      ) : null}
      <Field label="Client name" placeholder="Karachi Bakery" autoCapitalize="words" autoCorrect={false} value={draft.name} onChangeText={(name) => change({ name })} error={tried ? nameProblem : null} />
      <Field label="Address or tax number (optional)" multiline value={draft.details} onChangeText={(details) => change({ details })} hint="It is printed below the name." />
      <Field
        label="WhatsApp number (optional)"
        placeholder="0300 0000000"
        keyboardType="phone-pad"
        value={draft.phone}
        onChangeText={(phone) => change({ phone })}
        error={tried ? phoneProblem : null}
        hint="It is not printed."
      />
    </Sheet>
  );
}
