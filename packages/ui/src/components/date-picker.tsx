import { Input } from './input';
import type { InputProps } from './input';

export type DatePickerProps = Omit<InputProps, 'type'>;

export function DatePicker(props: DatePickerProps) {
  return <Input {...props} type="date" />;
}
