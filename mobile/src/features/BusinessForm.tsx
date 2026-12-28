import { useState } from 'react';

import type { Business } from '../domain/office';
import { Button } from '../kit/components/Button';
import { NumberStepper } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { NumberField } from './NumberField';
import { useOpenCount } from './useOpenCount';

type Props = { open: boolean; business: Business; onClose: () => void; onSave: (business: Business) => void };

export function BusinessForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, business, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(business);
  const [tried, setTried] = useState(false);
  const change = (part: Partial<Business>) => setDraft({ ...draft, ...part });

  function save() {
    if (!draft.name.trim()) return setTried(true);
    onSave({ ...draft, name: draft.name.trim(), details: draft.details.trim(), payment: draft.payment.trim(), tax: Math.min(100, draft.tax) });
  }

  return (
    <Sheet open={open} title="Your business" onClose={onClose} footer={<Button label="Save the business" onPress={save} />}>
      <Field label="Business name" placeholder="Noor Printing" autoCapitalize="words" value={draft.name} onChangeText={(name) => change({ name })} error={tried && !draft.name.trim() ? 'Please write a name.' : null} />
      <Field label="Address and contact" multiline value={draft.details} onChangeText={(details) => change({ details })} />
      <Field label="How to pay" multiline value={draft.payment} onChangeText={(payment) => change({ payment })} hint="For example the bank and the account." />
      <NumberStepper label="Days to pay" value={draft.days} max={90} format={(days) => (days ? String(days) : 'None')} onChange={(days) => change({ days })} />
      <NumberField label="Tax on new invoices" suffix="%" value={draft.tax} onChange={(tax) => change({ tax })} />
    </Sheet>
  );
}
