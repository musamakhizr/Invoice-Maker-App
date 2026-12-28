import { useState, type ComponentProps } from 'react';

import { parseAmount } from '../domain/number';
import { Field } from '../kit/components/Field';

type Props = Omit<ComponentProps<typeof Field>, 'value' | 'onChange' | 'onChangeText'> & { value: number; onChange: (value: number) => void };

/** Keeps what the person typed ("12.") on screen and reports the number it stands for (12). Zero is an empty field. */
export function NumberField({ value, onChange, ...rest }: Props) {
  const [draft, setDraft] = useState(value ? String(value) : '');
  const text = parseAmount(draft) === value ? draft : String(value);
  return (
    <Field
      keyboardType="decimal-pad"
      placeholder="0"
      selectTextOnFocus
      {...rest}
      value={text}
      onChangeText={(next) => {
        setDraft(next);
        onChange(parseAmount(next));
      }}
    />
  );
}
