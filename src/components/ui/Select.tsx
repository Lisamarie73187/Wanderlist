import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import './Input.css';

export interface SelectProps extends ComponentPropsWithoutRef<'select'> {
  invalid?: boolean;
}

/** Select primitive, styled identically to <Input>. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, className, style, children, ...rest },
  ref,
) {
  const classes = ['ui-input', className].filter(Boolean).join(' ');

  return (
    <select
      ref={ref}
      className={classes}
      data-invalid={invalid ? 'true' : undefined}
      aria-invalid={invalid || undefined}
      style={style}
      {...rest}
    >
      {children}
    </select>
  );
});
