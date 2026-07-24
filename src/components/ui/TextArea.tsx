import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import './Input.css';

export interface TextAreaProps extends ComponentPropsWithoutRef<'textarea'> {
  invalid?: boolean;
}

/** Multi-line text input primitive, styled identically to <Input>. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { invalid, className, style, rows = 4, ...rest },
  ref,
) {
  const classes = ['ui-input', className].filter(Boolean).join(' ');

  return (
    <textarea
      ref={ref}
      className={classes}
      data-invalid={invalid ? 'true' : undefined}
      aria-invalid={invalid || undefined}
      rows={rows}
      style={style}
      {...rest}
    />
  );
});
