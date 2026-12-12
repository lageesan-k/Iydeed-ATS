import { Input } from './input';
import type { InputProps } from './input';

export type TimePickerProps = Omit<InputProps, 'type'>;

export function TimePicker(props: TimePickerProps) {
  return <Input {...props} type="time" />;
}
