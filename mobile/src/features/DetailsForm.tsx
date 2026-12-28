import { useRef, useState } from 'react';

import { numberProblem, type Invoice } from '../domain/invoice';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { NumberField } from './NumberField';
import { useOpenCount } from './useOpenCount';

type Details = Pick<Invoice, 'number' | 'note'>;
type Props = { open: boolean; invoice: Invoice; invoices: Invoice[]; onClose: () => void; onSave: (details: Details) => void };

export function DetailsForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, invoice, invoices, onClose, onSave }: Props) {
  const [details, setDetails] = useState<Details>({ number: invoice.number, note: invoice.note });
  const saved = useRef(false);
  const problem = numberProblem({ ...invoice, ...details }, invoices);

  function save() {
    if (problem || saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave({ ...details, note: details.note.trim() });
  }

  return (
    <Sheet open={open} title="Number and note" onClose={onClose} footer={<Button label="Save number and note" onPress={save} disabled={!!problem} />}>
      <NumberField
        label="Invoice number"
        keyboardType="number-pad"
        value={details.number}
        onChange={(number) => setDetails({ ...details, number: Math.floor(number) })}
        error={problem}
      />
      <Field
        label="Note (optional)"
        placeholder="Thank you for your order!"
        hint="Stands at the end of the page."
        multiline
        value={details.note}
        onChangeText={(note) => setDetails({ ...details, note })}
      />
    </Sheet>
  );
}
