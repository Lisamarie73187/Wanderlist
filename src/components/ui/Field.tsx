import { cloneElement, isValidElement, useId } from 'react';
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';
import { Text } from './Text';
import './Field.css';

interface ControlInjectedProps {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  invalid?: boolean;
}

export interface FieldProps extends ComponentPropsWithoutRef<'div'> {
  label: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  /** A single <Input>/<TextArea>/<Select> — Field wires its id/aria-* automatically. */
  children: ReactElement<ControlInjectedProps>;
}

/**
 * Label + control + helper/error text, with the accessibility wiring
 * (htmlFor, aria-describedby, aria-invalid) applied automatically to the
 * single form-control child.
 */
export function Field({ label, helper, error, className, children, ...rest }: FieldProps) {
  const controlId = useId();
  const helperId = helper ? `${controlId}-helper` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  const classes = ['ui-field', className].filter(Boolean).join(' ');

  const control = isValidElement(children)
    ? cloneElement(children, {
        id: controlId,
        'aria-describedby': describedBy,
        'aria-invalid': Boolean(error) || undefined,
        invalid: Boolean(error),
      })
    : children;

  return (
    <div className={classes} {...rest}>
      <label htmlFor={controlId} className="ui-field-label">
        <Text as="span" variant="label" tone="muted">{label}</Text>
      </label>
      {control}
      {helper && (
        <Text id={helperId} variant="body" tone="muted" className="ui-field-helper">
          {helper}
        </Text>
      )}
      {error && (
        <Text id={errorId} variant="body" tone="danger" className="ui-field-error">
          {error}
        </Text>
      )}
    </div>
  );
}
