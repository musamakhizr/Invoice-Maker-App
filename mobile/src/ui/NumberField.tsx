import { useState } from 'react';
import type { TextInputProps } from 'react-native';

import { parseAmount } from '../domain/number';
import { Field } from './Field';

type Props = Omit<TextInputProps, 'value' | 'onChange' | 'onChangeText' | 'accessibilityLabel'> & {
  label: string;
  value: number;
  onChange: (value: number) => void;
};

/** Keeps what the person typed ("12.") on screen and reports the number it stands for (12). */
export function NumberField({ value, onChange, ...rest }: Props) {
  const [draft, setDraft] = useState(String(value));
  const text = parseAmount(draft) === value ? draft : String(value);
  return (
    <Field
      keyboardType="decimal-pad"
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
