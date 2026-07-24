import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import './Input.css';

export interface InputProps extends ComponentPropsWithoutRef<'input'> {
  invalid?: boolean;
}

/** Text input primitive. Pair with <Field> for label/helper/error wiring. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, style, ...rest },
  ref,
) {
  const classes = ['ui-input', className].filter(Boolean).join(' ');

  return (
    <input
      ref={ref}
      className={classes}
      data-invalid={invalid ? 'true' : undefined}
      aria-invalid={invalid || undefined}
      style={style}
      {...rest}
    />
  );
});
